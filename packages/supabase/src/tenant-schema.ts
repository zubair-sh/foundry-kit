/** First line of the tenant migration, followed by the tenant's name. Written only for apps with a `tenant` section. */
export const TENANT_SCHEMA_MARKER = "-- @foundry-kit/supabase tenant schema 1:";

/**
 * Tenants (what people share: stores, teams, clinics), their members, roles and invitations. Everything is named
 * after the config's `tenant.name`, e.g. `stores`, `store_members` and `private.store_ids_with()`.
 */
export const tenantSchema = ({ name, plural }: { name: string; plural: string }) =>
  `${TENANT_SCHEMA_MARKER} ${name}\n${template}`.replaceAll("{one}", name).replaceAll("{many}", plural);

const template = `-- Written once by @foundry-kit/supabase/migrations.

/* ---------------------------------------------- Tables ---------------------------------------------- */

create table public.{many} (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index {many}_created_by on public.{many} (created_by);

-- Roles that exist in one {one} only go away with it.
alter table public.roles add foreign key (tenant_id) references public.{many} (id) on delete cascade;

-- No cascade from roles: a role that someone still has can't be removed.
create table public.{one}_members (
  {one}_id uuid not null references public.{many} (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  scope text not null default '{one}' check (scope = '{one}'),
  role text not null,
  created_at timestamptz not null default now(),
  primary key ({one}_id, user_id),
  foreign key (scope, role) references public.roles (scope, key)
);
create index {one}_members_user on public.{one}_members (user_id);
create index {one}_members_role on public.{one}_members (scope, role);

-- Deleting a role cancels the invitations that offer it.
create table public.{one}_invitations (
  id uuid primary key default gen_random_uuid(),
  {one}_id uuid not null references public.{many} (id) on delete cascade,
  email text not null check (email = lower(email) and char_length(email) <= 254),
  scope text not null default '{one}' check (scope = '{one}'),
  role text not null,
  invited_by uuid references public.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  unique ({one}_id, email),
  foreign key (scope, role) references public.roles (scope, key) on delete cascade
);
create index {one}_invitations_email on public.{one}_invitations (email);
create index {one}_invitations_role on public.{one}_invitations (scope, role);
create index {one}_invitations_invited_by on public.{one}_invitations (invited_by);

create trigger {many}_touch_updated_at
  before update on public.{many}
  for each row execute function private.touch_updated_at();

/* ---------------------------------------------- Lookups ---------------------------------------------- */

-- The {many} where the signed-in user has a permission. Use it in the rules of every table with a {one}_id:
--   using ({one}_id in (select private.{one}_ids_with('orders.read')))
create function private.{one}_ids_with(required text)
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select m.{one}_id
  from public.{one}_members m
  join public.role_permissions rp on rp.scope = m.scope and rp.role = m.role
  where m.user_id = (select auth.uid()) and rp.permission = required;
$$;

create function private.my_{one}_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select {one}_id from public.{one}_members where user_id = (select auth.uid());
$$;

create function private.has_{one}_permission(target_{one} uuid, required text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select target_{one} in (select private.{one}_ids_with(required));
$$;

-- Whether the signed-in user has every permission of a {one} role, so they may give it or take it away.
create function private.covers_{one}_role(target_{one} uuid, target_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1 from public.role_permissions rp
    where rp.scope = '{one}' and rp.role = target_role
      and not private.has_{one}_permission(target_{one}, rp.permission)
  );
$$;

-- The role that people get for creating a {one}. Every {one} keeps someone with it.
create function private.{one}_has_owner(target_{one} uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.{one}_members m
    join public.roles r on r.scope = m.scope and r.key = m.role
    where m.{one}_id = target_{one} and r.is_default
  );
$$;

-- Built-in roles and the ones made for every {one}, plus this {one}'s own.
create function private.{one}_role_exists(target_{one} uuid, target_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.roles
    where scope = '{one}' and key = target_role and (tenant_id is null or tenant_id = target_{one})
  );
$$;

-- Only a confirmed address proves that an invitation is for this person.
create function private.my_confirmed_email()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select lower(email) from auth.users where id = (select auth.uid()) and email_confirmed_at is not null;
$$;

revoke all on function
  private.{one}_ids_with(text), private.my_{one}_ids(), private.has_{one}_permission(uuid, text),
  private.covers_{one}_role(uuid, text), private.{one}_role_exists(uuid, text), private.{one}_has_owner(uuid), private.my_confirmed_email()
  from public, anon, authenticated;
grant execute on function
  private.{one}_ids_with(text), private.my_{one}_ids(), private.has_{one}_permission(uuid, text)
  to authenticated, service_role;

/* ------------------------------------------- Rules and grants ------------------------------------------- */

alter table public.{many} enable row level security;
alter table public.{one}_members enable row level security;
alter table public.{one}_invitations enable row level security;

revoke all on public.{many}, public.{one}_members, public.{one}_invitations from anon, authenticated;
grant select on public.{many}, public.{one}_members, public.{one}_invitations to authenticated;
grant select, insert, update, delete on public.{many}, public.{one}_members, public.{one}_invitations to service_role;

alter policy "roles: read" on public.roles
  using (
    case when scope = 'main' then (select private.can_read_main_roles())
    else tenant_id is null or tenant_id in (select private.my_{one}_ids()) end
  );

create policy "{many}: members read" on public.{many}
  for select to authenticated
  using (id in (select private.my_{one}_ids()));

create policy "{one}_members: read own, or the {one}'s with members.read" on public.{one}_members
  for select to authenticated
  using (user_id = (select auth.uid()) or {one}_id in (select private.{one}_ids_with('members.read')));

create policy "{one}_invitations: read with members.manage" on public.{one}_invitations
  for select to authenticated
  using ({one}_id in (select private.{one}_ids_with('members.manage')));

/* ---------------------------------------------- Creating and renaming ---------------------------------------------- */

-- Creates a {one}; the caller becomes its owner.
create function public.create_{one}({one}_name text)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  new_{one} uuid;
begin
  if me is null or not exists (select 1 from public.users where id = me) then
    raise exception 'not_allowed';
  end if;
  if {one}_name is null or char_length(btrim({one}_name)) not between 1 and 80 then
    raise exception 'invalid_name';
  end if;
  perform pg_advisory_xact_lock(hashtext('foundry_kit.create_{one}'), hashtext(me::text));
  if (select count(*) from public.{many} where created_by = me) >= 10 then
    raise exception 'limit_reached';
  end if;
  insert into public.{many} (name, created_by) values (btrim({one}_name), me) returning id into new_{one};
  insert into public.{one}_members ({one}_id, user_id, role)
  select new_{one}, me, key from public.roles where scope = '{one}' and is_default;
  if not private.{one}_has_owner(new_{one}) then
    raise exception 'not_found';
  end if;
  return new_{one};
end;
$$;

create function public.rename_{one}(target_{one} uuid, {one}_name text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not private.has_{one}_permission(target_{one}, '{one}.manage') then
    raise exception 'not_allowed';
  end if;
  if {one}_name is null or char_length(btrim({one}_name)) not between 1 and 80 then
    raise exception 'invalid_name';
  end if;
  update public.{many} set name = btrim({one}_name) where id = target_{one};
end;
$$;

/* ---------------------------------------------- Members ---------------------------------------------- */

-- A {one}'s members, for people with members.read. Only these columns: others in users stay private.
create function public.{one}_member_list(target_{one} uuid)
returns table (user_id uuid, email text, full_name text, role text, joined_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select m.user_id, u.email, u.full_name, m.role, m.created_at
  from public.{one}_members m
  join public.users u on u.id = m.user_id
  where m.{one}_id = target_{one} and (select private.has_{one}_permission(target_{one}, 'members.read'))
  order by m.created_at, m.user_id;
$$;

create function public.set_{one}_member_role(target_{one} uuid, target_user uuid, new_role text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  old_role text;
begin
  -- One change per {one} at a time, so two owners can't remove each other at the same moment.
  perform 1 from public.{many} where id = target_{one} for update;
  if not private.has_{one}_permission(target_{one}, 'members.manage') then
    raise exception 'not_allowed';
  end if;
  select role into old_role from public.{one}_members where {one}_id = target_{one} and user_id = target_user;
  if old_role is null or not private.{one}_role_exists(target_{one}, new_role) then
    raise exception 'not_found';
  end if;
  if not private.covers_{one}_role(target_{one}, old_role) or not private.covers_{one}_role(target_{one}, new_role) then
    raise exception 'not_allowed';
  end if;
  update public.{one}_members set role = new_role where {one}_id = target_{one} and user_id = target_user;
  if not private.{one}_has_owner(target_{one}) then
    raise exception 'last_owner';
  end if;
  -- Invitations they sent may offer more than they can give now.
  if new_role <> old_role then
    delete from public.{one}_invitations where {one}_id = target_{one} and invited_by = target_user;
  end if;
end;
$$;

-- Removes someone from a {one}. Anyone can remove themselves.
create function public.remove_{one}_member(target_{one} uuid, target_user uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  old_role text;
begin
  perform 1 from public.{many} where id = target_{one} for update;
  if target_user is distinct from auth.uid() and not private.has_{one}_permission(target_{one}, 'members.manage') then
    raise exception 'not_allowed';
  end if;
  select role into old_role from public.{one}_members where {one}_id = target_{one} and user_id = target_user;
  if old_role is null then
    raise exception 'not_found';
  end if;
  if target_user is distinct from auth.uid() and not private.covers_{one}_role(target_{one}, old_role) then
    raise exception 'not_allowed';
  end if;
  delete from public.{one}_members where {one}_id = target_{one} and user_id = target_user;
  if not private.{one}_has_owner(target_{one}) then
    raise exception 'last_owner';
  end if;
  delete from public.{one}_invitations where {one}_id = target_{one} and invited_by = target_user;
end;
$$;

/* ---------------------------------------------- Roles of one {one} ---------------------------------------------- */

-- Like save_role, for a role that exists in this {one} only. Needs roles.manage there, and every permission involved.
create function public.save_{one}_role(
  target_{one} uuid,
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
  perform 1 from public.{many} where id = target_{one} for update;
  perform pg_advisory_xact_lock(hashtext('foundry_kit.user_roles'));
  if not private.has_{one}_permission(target_{one}, 'roles.manage') then
    raise exception 'not_allowed';
  end if;
  if role_key is not null and not private.{one}_role_exists(target_{one}, role_key) then
    raise exception 'not_found';
  end if;
  if not private.covers_{one}_role(target_{one}, role_key) or exists (
    select 1 from public.permissions p
    where p.scope = '{one}' and p.key = any (role_permissions)
      and not private.has_{one}_permission(target_{one}, p.key)
  ) then
    raise exception 'not_allowed';
  end if;
  return private.write_role('{one}', target_{one}, role_key, role_name, role_description, role_permissions);
end;
$$;

create function public.delete_{one}_role(target_{one} uuid, role_key text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform 1 from public.{many} where id = target_{one} for update;
  perform pg_advisory_xact_lock(hashtext('foundry_kit.user_roles'));
  if not private.has_{one}_permission(target_{one}, 'roles.manage')
    or not private.covers_{one}_role(target_{one}, role_key) then
    raise exception 'not_allowed';
  end if;
  perform private.erase_role('{one}', target_{one}, role_key);
end;
$$;

/* ---------------------------------------------- Invitations ---------------------------------------------- */

-- Invites an address, or replaces its invitation. Never says whether the address has an account.
create function public.invite_to_{one}(target_{one} uuid, invitee_email text, new_role text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  address text := lower(btrim(invitee_email));
begin
  perform 1 from public.{many} where id = target_{one} for update;
  if not private.has_{one}_permission(target_{one}, 'members.manage') then
    raise exception 'not_allowed';
  end if;
  if address is null or char_length(address) > 254 or address !~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' then
    raise exception 'invalid_email';
  end if;
  if not private.{one}_role_exists(target_{one}, new_role) then
    raise exception 'not_found';
  end if;
  if not private.covers_{one}_role(target_{one}, new_role)
    or exists (
      select 1 from public.{one}_invitations i
      where i.{one}_id = target_{one} and i.email = address and not private.covers_{one}_role(target_{one}, i.role)
    ) then
    raise exception 'not_allowed';
  end if;
  -- People who manage members can see this already.
  if exists (
    select 1 from public.{one}_members m join public.users u on u.id = m.user_id
    where m.{one}_id = target_{one} and lower(u.email) = address
  ) then
    raise exception 'already_member';
  end if;
  delete from public.{one}_invitations where {one}_id = target_{one} and expires_at <= now();
  if (select count(*) from public.{one}_invitations where {one}_id = target_{one} and email <> address) >= 100 then
    raise exception 'limit_reached';
  end if;
  insert into public.{one}_invitations ({one}_id, email, role, invited_by)
  values (target_{one}, address, new_role, auth.uid())
  on conflict ({one}_id, email) do update
  set role = excluded.role, invited_by = excluded.invited_by, created_at = now(), expires_at = excluded.expires_at;
end;
$$;

create function public.cancel_{one}_invitation(invitation uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  delete from public.{one}_invitations
  where id = invitation and {one}_id in (select private.{one}_ids_with('members.manage'));
  if not found then
    raise exception 'not_found';
  end if;
end;
$$;

-- Invitations waiting for the signed-in user.
create function public.my_{one}_invitations()
returns table (id uuid, {one}_name text, role text, role_name text, expires_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select i.id, s.name, i.role, r.name, i.expires_at
  from public.{one}_invitations i
  join public.{many} s on s.id = i.{one}_id
  join public.roles r on r.scope = i.scope and r.key = i.role
  where i.email = (select private.my_confirmed_email()) and i.expires_at > now()
  order by i.created_at desc;
$$;

-- Joins the {one} and returns its id. Deleting the invitation first means it works once.
create function public.accept_{one}_invitation(invitation uuid)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  joined uuid;
  joined_role text;
begin
  -- Lock the {one} first, like the other functions, so they wait for each other instead of deadlocking.
  perform 1 from public.{many}
  where id = (select i.{one}_id from public.{one}_invitations i
    where i.id = invitation and i.email = private.my_confirmed_email())
  for update;
  delete from public.{one}_invitations
  where id = invitation and email = private.my_confirmed_email() and expires_at > now()
  returning {one}_id, role into joined, joined_role;
  if joined is null then
    raise exception 'not_found';
  end if;
  insert into public.{one}_members ({one}_id, user_id, role)
  values (joined, auth.uid(), joined_role)
  on conflict ({one}_id, user_id) do nothing;
  return joined;
end;
$$;

create function public.decline_{one}_invitation(invitation uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  delete from public.{one}_invitations where id = invitation and email = private.my_confirmed_email();
  if not found then
    raise exception 'not_found';
  end if;
end;
$$;

/* ---------------------------------------------- With {many} included ---------------------------------------------- */

-- The signed-in user's main roles and permissions, and what they may do in each of their {many}.
create or replace function public.my_access()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'roles', coalesce((
      select jsonb_agg(ur.role order by ur.role)
      from public.user_roles ur
      where ur.user_id = (select auth.uid())
    ), '[]'::jsonb),
    'permissions', coalesce((
      select jsonb_agg(distinct rp.permission)
      from public.user_roles ur
      join public.role_permissions rp on rp.scope = ur.scope and rp.role = ur.role
      where ur.user_id = (select auth.uid())
    ), '[]'::jsonb),
    'tenants', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', s.id,
          'name', s.name,
          'role', m.role,
          'permissions', coalesce((
            select jsonb_agg(rp.permission order by rp.permission)
            from public.role_permissions rp
            where rp.scope = m.scope and rp.role = m.role
          ), '[]'::jsonb)
        )
        order by m.created_at, s.id
      )
      from public.{one}_members m
      join public.{many} s on s.id = m.{one}_id
      where m.user_id = (select auth.uid())
    ), '[]'::jsonb)
  );
$$;

create or replace function public.role_counts()
returns table (scope text, role text, people bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select assigned.scope, assigned.role, count(distinct assigned.user_id)
  from (
    select ur.scope, ur.role, ur.user_id from public.user_roles ur
    union all
    select m.scope, m.role, m.user_id
    from public.{one}_members m
    join public.roles r on r.scope = m.scope and r.key = m.role and r.tenant_id is null
  ) as assigned
  where (select private.has_permission('roles.manage'))
  group by assigned.scope, assigned.role;
$$;

revoke all on function
  public.create_{one}(text), public.rename_{one}(uuid, text), public.{one}_member_list(uuid),
  public.set_{one}_member_role(uuid, uuid, text), public.remove_{one}_member(uuid, uuid),
  public.save_{one}_role(uuid, text, text, text, text[]), public.delete_{one}_role(uuid, text),
  public.invite_to_{one}(uuid, text, text), public.cancel_{one}_invitation(uuid), public.my_{one}_invitations(),
  public.accept_{one}_invitation(uuid), public.decline_{one}_invitation(uuid)
  from public, anon;
grant execute on function
  public.create_{one}(text), public.rename_{one}(uuid, text), public.{one}_member_list(uuid),
  public.set_{one}_member_role(uuid, uuid, text), public.remove_{one}_member(uuid, uuid),
  public.save_{one}_role(uuid, text, text, text, text[]), public.delete_{one}_role(uuid, text),
  public.invite_to_{one}(uuid, text, text), public.cancel_{one}_invitation(uuid), public.my_{one}_invitations(),
  public.accept_{one}_invitation(uuid), public.decline_{one}_invitation(uuid)
  to authenticated;
`;
