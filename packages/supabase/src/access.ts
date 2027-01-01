// @foundry-kit/supabase/access: an app's roles and permissions, defined once. Safe to import anywhere.

/** One level of access: its permissions, and the built-in roles with what each may do. */
type Level<Permission extends string, Role extends string> = {
  permissions: readonly Permission[];
  /** Each role's permissions, in the order the roles were defined. */
  roles: Readonly<Record<Role, readonly Permission[]>>;
  /** Permissions that only built-in roles can have. */
  reserved: readonly Permission[];
};

/** Roles and permissions, as returned by `defineAccess`. Pass it to `createServerAuth` and `writeAccessMigrations`. */
export type Access<
  Permission extends string = string,
  Role extends string = string,
  TenantPermission extends string = string,
  TenantRole extends string = string,
> = {
  /** For the whole app. */
  main: Level<Permission, Role> & { defaultRole: Role };
  /** Inside one tenant: a store, a team, a clinic. */
  tenant?: Level<TenantPermission, TenantRole> & { creatorRole: TenantRole; name: string; plural: string };
};

/** The main permission names of an `Access`, e.g. `PermissionOf<typeof access>`. */
export type PermissionOf<A> = A extends Access<infer P, string, string, string> ? P : never;
/** The tenant permission names of an `Access`. */
export type TenantPermissionOf<A> = A extends Access<string, string, infer P, string> ? P : never;
/** The built-in main roles of an `Access`. Admins can create more, so a user's role can be any string. */
export type RoleOf<A> = A extends { main: { defaultRole: infer Role } } ? Role : never;
/** The built-in tenant roles of an `Access`. */
export type TenantRoleOf<A> = A extends Access<string, string, string, infer Role> ? Role : never;

const NAME = /^[a-z][a-z0-9_.-]{0,62}$/;
const TENANT_NAME = /^[a-z]+(_[a-z]+)*$/;
/** Would clash with the kit's own tables. */
const TAKEN = ["main", "user", "users", "role", "roles", "permission", "permissions", "user_role", "user_roles"];
/** Prefix of the roles admins create, so the config can never clash with one. */
const CUSTOM = "custom-";

const fail = (problem: string) => {
  throw new Error(`@foundry-kit/supabase: ${problem}`);
};

function defineLevel<Permission extends string, Role extends string>(
  {
    permissions,
    roles,
    reserved = [],
  }: {
    permissions: readonly Permission[];
    roles: Record<Role, "*" | readonly Permission[]>;
    reserved?: readonly Permission[];
  },
  firstRole: Role,
  alwaysReserved: readonly string[],
): Level<Permission, Role> {
  for (const name of [...permissions, ...Object.keys(roles)])
    if (!NAME.test(name)) fail(`"${name}" is not a valid role or permission name (use a-z, 0-9, ".", "_" and "-").`);
  for (const role of Object.keys(roles))
    if (role.startsWith(CUSTOM)) fail(`role "${role}" can't start with "${CUSTOM}": roles created in the app do.`);
  if (new Set(permissions).size !== permissions.length) fail("a permission is listed twice.");
  if (!Object.hasOwn(roles, firstRole)) fail(`"${firstRole}" (defaultRole or creatorRole) is not one of the roles.`);
  for (const permission of reserved)
    if (!permissions.includes(permission)) fail(`reserved has an unknown permission "${permission}".`);

  const expanded = {} as Record<Role, readonly Permission[]>;
  for (const [role, granted] of Object.entries(roles) as [Role, "*" | readonly Permission[]][]) {
    expanded[role] = granted === "*" ? permissions : [...new Set(granted)];
    for (const permission of expanded[role])
      if (!permissions.includes(permission)) fail(`role "${role}" has an unknown permission "${permission}".`);
  }
  return {
    permissions,
    roles: expanded,
    reserved: permissions.filter((name) => alwaysReserved.includes(name) || reserved.includes(name)),
  };
}

/**
 * The app's permissions and built-in roles. `"*"` means every permission. Admins can create more roles in the app
 * from the same permissions; they can't change the built-in ones.
 *
 * - `main` applies to the whole app. `defaultRole` is what new accounts get. The database rules know `users.read` (see
 *   every user), `users.manage` (change main roles) and `roles.manage` (create and edit roles).
 * - `tenant` is optional: what people share and have separate roles in. `name` says what it is ("store", "team",
 *   "clinic") and names its tables and functions, so it can't change later; `plural` is for names that don't just take
 *   an "s". `creatorRole` is what people get for creating one; every tenant keeps someone with it. The rules know
 *   `members.read`, `members.manage`, `roles.manage` (create roles for that tenant only) and `<name>.manage`.
 *   Nothing here gives access to main roles or permissions.
 * - `reserved` permissions can't be put in roles created in the app. `users.manage`, `roles.manage` and
 *   `<name>.manage` always are.
 *
 * ```ts
 * export const access = defineAccess({
 *   main: {
 *     permissions: ["users.read", "users.manage", "roles.manage"],
 *     roles: { user: [], admin: "*" },
 *     defaultRole: "user",
 *   },
 *   tenant: {
 *     name: "store",
 *     permissions: ["orders.read", "members.read", "members.manage", "roles.manage", "store.manage"],
 *     roles: { owner: "*", staff: ["orders.read"] },
 *     creatorRole: "owner",
 *   },
 * });
 * ```
 */
export function defineAccess<
  const Permission extends string,
  Role extends string,
  const TenantPermission extends string = never,
  TenantRole extends string = never,
>(config: {
  main: {
    permissions: readonly Permission[];
    roles: Record<Role, "*" | readonly NoInfer<Permission>[]>;
    defaultRole: NoInfer<Role>;
    reserved?: readonly NoInfer<Permission>[];
  };
  tenant?: {
    name: string;
    plural?: string;
    permissions: readonly TenantPermission[];
    roles: Record<TenantRole, "*" | readonly NoInfer<TenantPermission>[]>;
    creatorRole: NoInfer<TenantRole>;
    reserved?: readonly NoInfer<TenantPermission>[];
  };
}): Access<Permission, Role, TenantPermission, TenantRole> {
  const { main, tenant } = config;
  const plural = tenant?.plural ?? `${tenant?.name}s`;
  if (tenant)
    for (const name of [tenant.name, plural])
      if (!TENANT_NAME.test(name) || name.length > 24 || TAKEN.includes(name) || tenant.name === plural)
        fail(
          `"${name}" can't be a tenant name or plural (use a-z and "_", at most 24 characters, two different words).`,
        );
  return {
    main: {
      ...defineLevel<Permission, Role>(main, main.defaultRole, ["users.manage", "roles.manage"]),
      defaultRole: main.defaultRole,
    },
    ...(tenant && {
      tenant: {
        ...defineLevel<TenantPermission, TenantRole>(tenant, tenant.creatorRole, [
          "roles.manage",
          `${tenant.name}.manage`,
        ]),
        creatorRole: tenant.creatorRole,
        name: tenant.name,
        plural,
      },
    }),
  };
}

/** Why a change to roles, tenants or members failed, as a short code the app turns into its own message. */
export type AccessErrorCode = (typeof ACCESS_ERROR_CODES)[number] | "unknown";

/** The codes the database functions raise. */
export const ACCESS_ERROR_CODES = [
  "not_allowed",
  "not_found",
  "last_admin",
  "last_owner",
  "role_in_use",
  "name_taken",
  "invalid_name",
  "invalid_email",
  "already_member",
  "limit_reached",
] as const;

export type AccessResult = { error?: AccessErrorCode };
