/** First line of the migration that lets admins manage roles. */
export const ROLES_SCHEMA_MARKER = "-- @foundry-kit/supabase access schema 2";

/** Roles that admins create in the app, next to the built-in ones from the config. Only adds to schema 1. */
export const rolesSchema = `${ROLES_SCHEMA_MARKER}
-- Written once by @foundry-kit/supabase/migrations.

/* ---------------------------------------------- Tables ---------------------------------------------- */

-- Built-in roles come from the app's config and have no name here: the app translates their key.
alter table public.roles
  add column name text check (char_length(btrim(name)) between 1 and 60),
  add column description text check (char_length(description) <= 300),
  add column is_system boolean not null default false,
  -- Set on a role that exists in one tenant (a store, a team, ...) only.
  add column tenant_id uuid;
update public.roles set is_system = true;
alter table public.roles
  add constraint roles_custom_have_name check (is_system or name is not null),
  add constraint roles_tenant_check check (tenant_id is null or (scope <> 'main' and not is_system)),
  drop constraint roles_scope_check;
create unique index roles_name
  on public.roles (scope, coalesce(tenant_id, '00000000-0000-0000-0000-000000000000'), lower(btrim(name)));
create index roles_tenant on public.roles (tenant_id);

-- Reserved permissions belong to built-in roles only: nobody can put them in a role they create.
alter table public.permissions
  add column reserved boolean not null default false,
  drop constraint permissions_scope_check;

/* ---------------------------------------------- Who can read ---------------------------------------------- */

-- Main roles and permissions are only for people who manage users or roles.
create function private.can_read_main_roles()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.has_permission('users.read') or private.has_permission('roles.manage');
$$;

alter policy "roles: read" on public.roles
  using (tenant_id is null and (scope <> 'main' or (select private.can_read_main_roles())));
alter policy "permissions: read" on public.permissions
  using (scope <> 'main' or (select private.can_read_main_roles()));
-- The rule on roles applies inside this one too.
alter policy "role_permissions: read" on public.role_permissions
  using (exists (select 1 from public.roles r where r.scope = role_permissions.scope and r.key = role_permissions.role));

-- It returns only the caller's own access, and can no longer read it with the caller's rights.
alter function public.my_access() security definer;

/* ---------------------------------------------- Writing roles ---------------------------------------------- */

-- Creates or changes a role, without checking who asks: the functions that call it do. Returns the role's key.
create function private.write_role(
  role_scope text,
  role_tenant uuid,
  role_key text,
  role_name text,
  role_description text,
  role_permissions text[]
)
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  saved_key text := role_key;
  system_role boolean;
  wanted text[] := coalesce(role_permissions, '{}');
begin
  if role_name is null or char_length(btrim(role_name)) not between 1 and 60
    or char_length(role_description) > 300 then
    raise exception 'invalid_name';
  end if;

  if saved_key is not null then
    select is_system into system_role from public.roles
    where scope = role_scope and key = saved_key and (is_system or tenant_id is not distinct from role_tenant);
    if system_role is null then
      raise exception 'not_found';
    end if;
    if system_role then
      raise exception 'not_allowed';
    end if;
  end if;

  if exists (
    select 1 from unnest(wanted) as w (permission)
    where not exists (select 1 from public.permissions p where p.scope = role_scope and p.key = w.permission)
  ) then
    raise exception 'not_found';
  end if;
  if exists (select 1 from public.permissions where scope = role_scope and key = any (wanted) and reserved) then
    raise exception 'not_allowed';
  end if;

  -- A role called "Admin" next to the real admin would mislead people.
  if exists (
    select 1 from public.roles r
    where r.scope = role_scope
      and (r.tenant_id is null or r.tenant_id = role_tenant)
      and r.key is distinct from saved_key
      and lower(btrim(role_name)) in (lower(btrim(r.name)), case when r.is_system then lower(r.key) end)
  ) then
    raise exception 'name_taken';
  end if;

  if saved_key is null then
    if (select count(*) from public.roles
        where scope = role_scope and not is_system and tenant_id is not distinct from role_tenant) >= 50 then
      raise exception 'limit_reached';
    end if;
    saved_key := 'custom-' || replace(gen_random_uuid()::text, '-', '');
    insert into public.roles (scope, tenant_id, key, name, description, position)
    values (
      role_scope,
      role_tenant,
      saved_key,
      btrim(role_name),
      nullif(btrim(role_description), ''),
      (select coalesce(max(position), 0) + 1 from public.roles
       where scope = role_scope and (tenant_id is null or tenant_id = role_tenant))
    );
  else
    update public.roles
    set name = btrim(role_name), description = nullif(btrim(role_description), '')
    where scope = role_scope and key = saved_key;
  end if;

  delete from public.role_permissions rp
  where rp.scope = role_scope and rp.role = saved_key and not (rp.permission = any (wanted));
  insert into public.role_permissions (scope, role, permission)
  select distinct role_scope, saved_key, w.permission from unnest(wanted) as w (permission)
  on conflict do nothing;
  return saved_key;
end;
$$;

-- Deletes a created role, unless someone still has it. Doesn't check who asks either.
create function private.erase_role(role_scope text, role_tenant uuid, role_key text)
returns void
language plpgsql
volatile
set search_path = ''
as $$
declare
  system_role boolean;
begin
  select is_system into system_role from public.roles
  where scope = role_scope and key = role_key and (is_system or tenant_id is not distinct from role_tenant);
  if system_role is null then
    raise exception 'not_found';
  end if;
  if system_role then
    raise exception 'not_allowed';
  end if;
  delete from public.roles where scope = role_scope and key = role_key;
exception
  when foreign_key_violation then
    raise exception 'role_in_use';
end;
$$;

revoke all on function
  private.can_read_main_roles(), private.write_role(text, uuid, text, text, text, text[]),
  private.erase_role(text, uuid, text)
  from public, anon, authenticated;
grant execute on function private.can_read_main_roles() to authenticated, service_role;

/* ---------------------------------------------- Functions the app calls ---------------------------------------------- */

-- Creates a role (role_key null) or changes one, and returns its key. Takes effect at once for everyone who has it.
-- Needs the main roles.manage. In another scope than main, the role can be used in every tenant.
create function public.save_role(
  role_scope text,
  role_key text,
  role_name text,
  role_description text,
  role_permissions text[]
)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  -- The same lock as set_user_role: one change to roles at a time.
  perform pg_advisory_xact_lock(hashtext('foundry_kit.user_roles'));
  if not private.has_permission('roles.manage') then
    raise exception 'not_allowed';
  end if;
  if role_scope is null or not exists (select 1 from public.roles where scope = role_scope) then
    raise exception 'not_found';
  end if;
  if role_scope = 'main' and exists (
    select 1 from public.permissions p
    where p.scope = 'main' and p.key = any (role_permissions) and not private.has_permission(p.key)
  ) then
    raise exception 'not_allowed';
  end if;
  return private.write_role(role_scope, null, role_key, role_name, role_description, role_permissions);
end;
$$;

create function public.delete_role(role_scope text, role_key text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext('foundry_kit.user_roles'));
  if not private.has_permission('roles.manage') then
    raise exception 'not_allowed';
  end if;
  perform private.erase_role(role_scope, null, role_key);
end;
$$;

-- How many people have each role, for people who manage roles.
create function public.role_counts()
returns table (scope text, role text, people bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select ur.scope, ur.role, count(*)
  from public.user_roles ur
  where (select private.has_permission('roles.manage'))
  group by ur.scope, ur.role;
$$;

revoke all on function
  public.save_role(text, text, text, text, text[]), public.delete_role(text, text), public.role_counts()
  from public, anon;
grant execute on function
  public.save_role(text, text, text, text, text[]), public.delete_role(text, text), public.role_counts()
  to authenticated;
`;
