/** First line of the schema migration; how the generator recognizes that an app already has it. */
export const SCHEMA_MARKER = "-- @foundry-kit/supabase access schema 1";

/** Users, roles and permissions: tables, rules and functions. Plain SQL, so apps can read what they run. */
export const accessSchema = `${SCHEMA_MARKER}
-- Written once by @foundry-kit/supabase/migrations. To change the users table, add your own migration.

-- Functions used by rules live here: the Data API doesn't expose this schema.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

/* ---------------------------------------------- Tables ---------------------------------------------- */

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text check (char_length(full_name) <= 200),
  avatar_url text check (char_length(avatar_url) <= 2048),
  locale text check (char_length(locale) <= 35),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.roles (
  scope text not null check (scope in ('main')),
  key text not null,
  position integer not null default 0,
  is_default boolean not null default false,
  primary key (scope, key)
);
create unique index roles_one_default_per_scope on public.roles (scope) where is_default;

create table public.permissions (
  scope text not null check (scope in ('main')),
  key text not null,
  primary key (scope, key)
);

create table public.role_permissions (
  scope text not null,
  role text not null,
  permission text not null,
  primary key (scope, role, permission),
  foreign key (scope, role) references public.roles (scope, key) on delete cascade,
  foreign key (scope, permission) references public.permissions (scope, key) on delete cascade
);
create index role_permissions_permission on public.role_permissions (scope, permission);

-- No cascade from roles: a role that someone still has can't be removed.
create table public.user_roles (
  user_id uuid not null references public.users (id) on delete cascade,
  scope text not null default 'main' check (scope = 'main'),
  role text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, role),
  foreign key (scope, role) references public.roles (scope, key)
);
create index user_roles_role on public.user_roles (scope, role);

/* ---------------------------------------------- Lookup ---------------------------------------------- */

-- Whether the signed-in user has a permission. Use it in your own rules, wrapped in a select so it runs once per query:
--   using ((select private.has_permission('orders.read')))
create function private.has_permission(required text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.role_permissions rp on rp.scope = ur.scope and rp.role = ur.role
    where ur.user_id = (select auth.uid()) and rp.permission = required
  );
$$;
revoke all on function private.has_permission(text) from public, anon;
grant execute on function private.has_permission(text) to authenticated, service_role;

/* ------------------------------------------- Rules and grants ------------------------------------------- */

alter table public.users enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.user_roles enable row level security;

revoke all on public.users, public.roles, public.permissions, public.role_permissions, public.user_roles
  from anon, authenticated;
grant select on public.users, public.roles, public.permissions, public.role_permissions, public.user_roles
  to authenticated;
-- Only these columns: users can't change their id, email or any column you add, unless you grant it.
grant update (full_name, avatar_url, locale) on public.users to authenticated;
grant select, insert, update, delete
  on public.users, public.roles, public.permissions, public.role_permissions, public.user_roles to service_role;

create policy "users: read own, or all with users.read" on public.users
  for select to authenticated
  using (id = (select auth.uid()) or (select private.has_permission('users.read')));

create policy "users: update own" on public.users
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "user_roles: read own, or all with users.read" on public.user_roles
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.has_permission('users.read')));

create policy "roles: read" on public.roles for select to authenticated using (true);
create policy "permissions: read" on public.permissions for select to authenticated using (true);
create policy "role_permissions: read" on public.role_permissions for select to authenticated using (true);

/* ------------------------------------------- Keeping users in step ------------------------------------------- */

-- Sign-up values come from the user: show them, but never base access on them.
create function private.handle_auth_user_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 200),
    left(coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'), 2048)
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  select new.id, key from public.roles where scope = 'main' and is_default
  on conflict do nothing;
  return new;
end;
$$;

create function private.handle_auth_user_email_changed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.users set email = new.email where id = new.id;
  return new;
end;
$$;

create function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function private.handle_auth_user_created(), private.handle_auth_user_email_changed(),
  private.touch_updated_at() from public, anon, authenticated;

create trigger foundry_user_created
  after insert on auth.users
  for each row execute function private.handle_auth_user_created();

create trigger foundry_user_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function private.handle_auth_user_email_changed();

create trigger users_touch_updated_at
  before update on public.users
  for each row execute function private.touch_updated_at();

-- Accounts created before this migration. They get the default role from the roles migration that follows.
insert into public.users (id, email, full_name, avatar_url, created_at)
select
  id,
  email,
  left(coalesce(raw_user_meta_data ->> 'full_name', raw_user_meta_data ->> 'name'), 200),
  left(coalesce(raw_user_meta_data ->> 'avatar_url', raw_user_meta_data ->> 'picture'), 2048),
  coalesce(created_at, now())
from auth.users
on conflict (id) do nothing;

/* ---------------------------------------------- Functions the app calls ---------------------------------------------- */

-- The signed-in user's roles and permissions, in one call.
create function public.my_access()
returns jsonb
language sql
stable
security invoker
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
    ), '[]'::jsonb)
  );
$$;

-- Gives a user one main role, replacing the ones they had. The only way to change roles through the API.
create function public.set_user_role(target_user uuid, new_role text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  -- One change at a time, so two admins can't remove each other at the same moment and leave none.
  perform pg_advisory_xact_lock(hashtext('foundry_kit.user_roles'));

  if not private.has_permission('users.manage') then
    raise exception 'not_allowed';
  end if;
  if not exists (select 1 from public.users where id = target_user)
    or not exists (select 1 from public.roles where scope = 'main' and key = new_role) then
    raise exception 'not_found';
  end if;

  -- Nobody can give, or take away, permissions they don't have themselves.
  if exists (
    select 1
    from public.role_permissions rp
    where rp.scope = 'main'
      and (rp.role = new_role or rp.role in (select role from public.user_roles where user_id = target_user))
      and not private.has_permission(rp.permission)
  ) then
    raise exception 'not_allowed';
  end if;

  delete from public.user_roles where user_id = target_user and role <> new_role;
  insert into public.user_roles (user_id, role) values (target_user, new_role) on conflict do nothing;

  if not exists (
    select 1
    from public.user_roles ur
    join public.role_permissions rp on rp.scope = ur.scope and rp.role = ur.role
    where rp.permission = 'users.manage'
  ) then
    raise exception 'last_admin';
  end if;
end;
$$;

revoke all on function public.my_access(), public.set_user_role(uuid, text) from public, anon;
grant execute on function public.my_access(), public.set_user_role(uuid, text) to authenticated;
`;
