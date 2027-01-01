// @foundry-kit/supabase/access: an app's roles and permissions, defined once. Safe to import anywhere.

/** Roles and permissions, as returned by `defineAccess`. Pass it to `createServerAuth` and `writeAccessMigrations`. */
export type Access<Permission extends string = string, Role extends string = string> = {
  main: {
    permissions: readonly Permission[];
    /** Each role's permissions, in the order the roles were defined. */
    roles: Readonly<Record<Role, readonly Permission[]>>;
    defaultRole: Role;
  };
};

/** The permission names of an `Access`, e.g. `PermissionOf<typeof access>`. */
export type PermissionOf<A> = A extends Access<infer Permission, string> ? Permission : never;
/** The role names of an `Access`. */
export type RoleOf<A> = A extends { main: { defaultRole: infer Role } } ? Role : never;

const NAME = /^[a-z][a-z0-9_.-]{0,62}$/;

/**
 * The app's roles and what each may do. `"*"` means every permission. `defaultRole` is what new accounts get.
 *
 * Two permissions are built in to the database rules: `users.read` (see every user and their roles) and
 * `users.manage` (change roles). Give both to the role that administers the app.
 *
 * ```ts
 * export const access = defineAccess({
 *   main: {
 *     permissions: ["users.read", "users.manage"],
 *     roles: { user: [], admin: "*" },
 *     defaultRole: "user",
 *   },
 * });
 * ```
 */
export function defineAccess<const Permission extends string, Role extends string>(config: {
  main: {
    permissions: readonly Permission[];
    roles: Record<Role, "*" | readonly NoInfer<Permission>[]>;
    defaultRole: NoInfer<Role>;
  };
}): Access<Permission, Role> {
  const { permissions, roles, defaultRole } = config.main;
  const fail = (problem: string) => {
    throw new Error(`@foundry-kit/supabase: ${problem}`);
  };
  for (const name of [...permissions, ...Object.keys(roles)])
    if (!NAME.test(name)) fail(`"${name}" is not a valid role or permission name (use a-z, 0-9, ".", "_" and "-").`);
  if (new Set(permissions).size !== permissions.length) fail("a permission is listed twice.");
  if (!Object.hasOwn(roles, defaultRole)) fail(`defaultRole "${defaultRole}" is not one of the roles.`);

  const expanded = {} as Record<Role, readonly Permission[]>;
  for (const [role, granted] of Object.entries(roles) as [Role, "*" | readonly Permission[]][]) {
    expanded[role] = granted === "*" ? permissions : [...new Set(granted)];
    for (const permission of expanded[role])
      if (!permissions.includes(permission)) fail(`role "${role}" has an unknown permission "${permission}".`);
  }
  return { main: { permissions, roles: expanded, defaultRole } };
}

/** Why changing someone's role failed, as a short code the app turns into its own message. */
export type AccessErrorCode = "not_allowed" | "last_admin" | "not_found" | "unknown";

export type AccessResult = { error?: AccessErrorCode };
