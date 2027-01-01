// Runs the generated migrations in a real Postgres (PGlite) as different users, the way Supabase's API would.
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { defineAccess } from "../src/access";
import { accessSchema } from "../src/access-schema";
import { buildRolesSql } from "../src/migrations";
import { rolesSchema } from "../src/roles-schema";
import { createDatabase, id } from "./database";

const permissions = ["users.read", "users.manage", "roles.manage", "reports.read", "billing.manage"] as const;
const access = defineAccess({
  main: {
    permissions,
    roles: { user: [], support: ["users.read", "users.manage"], admin: "*" },
    defaultRole: "user",
    reserved: ["billing.manage"],
  },
});

const [ali, sana, admin, support] = [id(1), id(2), id(3), id(4)];

let { db, as, signUp } = {} as Awaited<ReturnType<typeof createDatabase>>;

const setRole = (by: string | null, user: string, role: string) =>
  as(by, "select public.set_user_role($1, $2)", [user, role]);
const rolesOf = async (user: string) =>
  (await db.query<{ role: string }>("select role from public.user_roles where user_id = $1", [user])).rows.map(
    (row) => row.role,
  );

beforeEach(async () => {
  ({ db, as, signUp } = await createDatabase());
  await signUp(ali, "ali@example.com", { full_name: "Ali" }); // Existed before the migration.
  await db.exec(accessSchema);
  await db.exec(rolesSchema);
  await db.exec(buildRolesSql(access));
  await signUp(sana, "sana@example.com", { name: "Sana", picture: "https://example.com/s.png" });
  await signUp(admin, "admin@example.com");
  await signUp(support, "support@example.com");
  await db.query("update public.user_roles set role = 'admin' where user_id = $1", [admin]);
  await db.query("update public.user_roles set role = 'support' where user_id = $1", [support]);
});

describe("accounts", () => {
  it("adds existing accounts and new sign-ups, with the default role", async () => {
    const { rows } = await db.query("select email, full_name, avatar_url from public.users order by id limit 2");
    expect(rows).toEqual([
      { email: "ali@example.com", full_name: "Ali", avatar_url: null },
      { email: "sana@example.com", full_name: "Sana", avatar_url: "https://example.com/s.png" },
    ]);
    expect(await rolesOf(ali)).toEqual(["user"]);
    expect(await rolesOf(sana)).toEqual(["user"]);
  });

  it("never blocks sign-up over odd profile values", async () => {
    await signUp(id(5), "long@example.com", { full_name: "x".repeat(5000), avatar_url: "y".repeat(5000) });
    expect(await rolesOf(id(5))).toEqual(["user"]);
  });

  it("follows email changes and deletions", async () => {
    await db.query("update auth.users set email = 'new@example.com' where id = $1", [ali]);
    expect(await as(ali, "select email from public.users")).toEqual([{ email: "new@example.com" }]);
    await db.query("delete from auth.users where id = $1", [ali]);
    expect(await rolesOf(ali)).toEqual([]);
  });
});

describe("reading", () => {
  it("shows people only themselves, and everyone to users.read", async () => {
    expect(await as(ali, "select id from public.users")).toEqual([{ id: ali }]);
    expect(await as(ali, "select user_id from public.user_roles")).toEqual([{ user_id: ali }]);
    expect(await as(admin, "select id from public.users")).toHaveLength(4);
    expect(await as(admin, "select user_id from public.user_roles")).toHaveLength(4);
  });

  it("shows the main roles and permissions only to people who manage them", async () => {
    for (const table of ["roles", "permissions", "role_permissions"]) {
      expect(await as(ali, `select * from public.${table}`)).toEqual([]);
      expect(await as(support, `select * from public.${table}`)).not.toEqual([]);
      expect(await as(admin, `select * from public.${table}`)).not.toEqual([]);
    }
  });

  it("gives signed-out visitors nothing", async () => {
    for (const table of ["users", "roles", "permissions", "role_permissions", "user_roles"])
      await expect(as(null, `select * from public.${table}`)).rejects.toThrow("permission denied");
    await expect(as(null, "select public.my_access()")).rejects.toThrow("permission denied");
    await expect(setRole(null, ali, "admin")).rejects.toThrow("permission denied");
  });

  it("reports the user's own access", async () => {
    const mine = async (user: string) =>
      (await as<{ my_access: { roles: string[]; permissions: string[] } }>(user, "select public.my_access()"))[0]!
        .my_access;
    expect(await mine(ali)).toEqual({ roles: ["user"], permissions: [] });
    const all = await mine(admin);
    expect(all.roles).toEqual(["admin"]);
    expect(all.permissions.sort()).toEqual([...permissions].sort());
  });
});

describe("profiles", () => {
  it("lets people edit their own name, avatar and language only", async () => {
    await as(ali, "update public.users set full_name = 'Ali K', locale = 'ur'");
    expect(await as(ali, "select full_name, locale from public.users")).toEqual([{ full_name: "Ali K", locale: "ur" }]);
    expect(await as(ali, "update public.users set full_name = 'Hacked' where id = $1 returning id", [sana])).toEqual(
      [],
    );
    expect(await as(admin, "update public.users set full_name = 'X' where id = $1 returning id", [sana])).toEqual([]);
    for (const change of ["email = 'x@example.com'", `id = '${id(9)}'`, "created_at = now()"])
      await expect(as(ali, `update public.users set ${change}`)).rejects.toThrow("permission denied");
    await expect(as(ali, "delete from public.users")).rejects.toThrow("permission denied");
  });

  it("keeps a column the project adds read-only until it is granted", async () => {
    await db.exec("alter table public.users add column phone text");
    await expect(as(ali, "update public.users set phone = '1'")).rejects.toThrow("permission denied");
    await db.exec("grant update (phone) on public.users to authenticated");
    await as(ali, "update public.users set phone = '1'");
    expect(await as(ali, "select phone from public.users")).toEqual([{ phone: "1" }]);
  });

  it("fills a project's column at sign-up with the trigger from the README", async () => {
    const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
    await db.exec("alter table public.users add column phone text");
    await db.exec(readme.match(/create function private\.fill_phone[\s\S]*?(?=```)/)![0]);
    await signUp(id(7), "phone@example.com", { phone: "0300" });
    expect(await as(id(7), "select phone from public.users")).toEqual([{ phone: "0300" }]);
  });
});

describe("changing roles", () => {
  it("can't be done by writing to the tables", async () => {
    for (const sql of [
      `insert into public.user_roles (user_id, role) values ('${ali}', 'admin')`,
      "update public.user_roles set role = 'admin'",
      "delete from public.user_roles",
      "insert into public.role_permissions values ('main', 'user', 'users.manage')",
      "insert into public.permissions values ('main', 'x')",
      "update public.roles set is_default = true",
    ])
      for (const user of [ali, admin]) await expect(as(user, sql)).rejects.toThrow("permission denied");
  });

  it("needs users.manage", async () => {
    await expect(setRole(ali, ali, "admin")).rejects.toThrow("not_allowed");
    await setRole(admin, ali, "support");
    expect(await rolesOf(ali)).toEqual(["support"]);
  });

  it("takes effect at once", async () => {
    await setRole(admin, support, "user");
    expect(await as(support, "select id from public.users")).toHaveLength(1);
    await expect(setRole(support, ali, "support")).rejects.toThrow("not_allowed");
  });

  it("can't give or take away permissions the caller doesn't have", async () => {
    await expect(setRole(support, support, "admin")).rejects.toThrow("not_allowed");
    await expect(setRole(support, ali, "admin")).rejects.toThrow("not_allowed");
    await expect(setRole(support, admin, "user")).rejects.toThrow("not_allowed");
    expect(await rolesOf(admin)).toEqual(["admin"]);
    await setRole(support, ali, "support");
  });

  it("always leaves someone who can manage users", async () => {
    await setRole(admin, support, "user");
    await expect(setRole(admin, admin, "user")).rejects.toThrow("last_admin");
    expect(await rolesOf(admin)).toEqual(["admin"]);
    await setRole(admin, ali, "admin");
    await setRole(admin, admin, "user");
    expect(await rolesOf(admin)).toEqual(["user"]);
  });

  it("rejects unknown users and roles", async () => {
    await expect(setRole(admin, id(9), "user")).rejects.toThrow("not_found");
    await expect(setRole(admin, ali, "owner")).rejects.toThrow("not_found");
  });
});

describe("roles admins create", () => {
  type Values = { key?: string | null; name?: string; scope?: string; permissions?: string[] };
  const save = async (by: string | null, { key = null, name = "Helper", scope = "main", permissions = [] }: Values) =>
    (
      await as<{ key: string }>(by, "select public.save_role($1, $2, $3, null, $4) as key", [
        scope,
        key,
        name,
        permissions,
      ])
    )[0]!.key;
  const remove = (by: string | null, key: string) => as(by, "select public.delete_role('main', $1)", [key]);

  it("can be created, changed, given out and deleted, with effect at once", async () => {
    const key = await save(admin, { permissions: ["users.read"] });
    await setRole(admin, ali, key);
    expect(await as(ali, "select id from public.users")).toHaveLength(4);
    expect(await as(admin, "select role, people from public.role_counts() where role = $1", [key])).toEqual([
      { role: key, people: 1 },
    ]);
    await save(admin, { key, name: " Viewer ", permissions: [] });
    expect(await as(ali, "select id from public.users")).toHaveLength(1);
    expect(await as(admin, "select name, is_system from public.roles where key = $1", [key])).toEqual([
      { name: "Viewer", is_system: false },
    ]);
    await expect(remove(admin, key)).rejects.toThrow("role_in_use");
    await setRole(admin, ali, "user");
    await remove(admin, key);
    await expect(remove(admin, key)).rejects.toThrow("not_found");
  });

  it("need roles.manage", async () => {
    const key = await save(admin, {});
    for (const user of [ali, support]) {
      await expect(save(user, { name: "Mine" })).rejects.toThrow("not_allowed");
      await expect(save(user, { key, permissions: ["users.read"] })).rejects.toThrow("not_allowed");
      await expect(remove(user, key)).rejects.toThrow("not_allowed");
      expect(await as(user, "select * from public.role_counts()")).toEqual([]);
    }
    await expect(save(null, {})).rejects.toThrow("permission denied");
  });

  it("can't have reserved, unknown or the caller's missing permissions", async () => {
    for (const permission of ["users.manage", "roles.manage", "billing.manage"])
      await expect(save(admin, { permissions: [permission] })).rejects.toThrow("not_allowed");
    await expect(save(admin, { permissions: ["nope"] })).rejects.toThrow("not_found");
    await db.exec("delete from public.role_permissions where role = 'admin' and permission = 'users.read'");
    await expect(save(admin, { permissions: ["users.read"] })).rejects.toThrow("not_allowed");
  });

  it("leave built-in roles alone", async () => {
    await expect(save(admin, { key: "user", permissions: ["users.read"] })).rejects.toThrow("not_allowed");
    await expect(remove(admin, "support")).rejects.toThrow("not_allowed");
    for (const name of ["Admin", " admin "]) await expect(save(admin, { name })).rejects.toThrow("name_taken");
  });

  it("need a name of their own", async () => {
    await save(admin, { name: "Helper" });
    await expect(save(admin, { name: "helper " })).rejects.toThrow("name_taken");
    for (const name of ["  ", "x".repeat(61)]) await expect(save(admin, { name })).rejects.toThrow("invalid_name");
    await expect(save(admin, { key: "custom-missing" })).rejects.toThrow("not_found");
    await expect(save(admin, { scope: "store" })).rejects.toThrow("not_found");
  });

  it("survive the next roles migration, without permissions that are gone or reserved", async () => {
    const key = await save(admin, { permissions: ["users.read", "reports.read"] });
    const grants = async () =>
      (await db.query<{ permission: string }>("select permission from public.role_permissions where role = $1", [key]))
        .rows;
    await db.exec(buildRolesSql(access));
    expect(await grants()).toHaveLength(2);
    const { main } = access;
    await db.exec(buildRolesSql({ main: { ...main, reserved: [...main.reserved, "reports.read"] } }));
    expect(await grants()).toEqual([{ permission: "users.read" }]);
  });
});

describe("the roles migration", () => {
  it("can run again without changing anything", async () => {
    const dump = async () =>
      (await db.query("select * from public.role_permissions, public.roles order by 1, 2, 3, 4, 5")).rows;
    const before = await dump();
    await db.exec(buildRolesSql(access));
    expect(await dump()).toEqual(before);
    expect(await rolesOf(admin)).toEqual(["admin"]);
  });

  it("removes permissions and unused roles, and moves the default", async () => {
    await setRole(admin, support, "user");
    const next = defineAccess({
      main: { permissions: ["users.read"], roles: { admin: "*", user: [], guest: [] }, defaultRole: "guest" },
    });
    await db.exec(buildRolesSql(next));
    expect((await db.query("select key from public.permissions")).rows).toEqual([{ key: "users.read" }]);
    expect((await db.query("select key from public.roles order by position")).rows).toEqual([
      { key: "admin" },
      { key: "user" },
      { key: "guest" },
    ]);
    await signUp(id(6), "new@example.com");
    expect(await rolesOf(id(6))).toEqual(["guest"]);
  });

  it("refuses to remove a role someone still has", async () => {
    const next = defineAccess({ main: { permissions, roles: { user: [], admin: "*" }, defaultRole: "user" } });
    await expect(db.exec(buildRolesSql(next))).rejects.toThrow("user_roles");
  });

  it("works with no permissions at all", async () => {
    await db.query("update public.user_roles set role = 'user'");
    await db.exec(buildRolesSql(defineAccess({ main: { permissions: [], roles: { user: [] }, defaultRole: "user" } })));
    expect((await db.query("select * from public.role_permissions")).rows).toEqual([]);
  });
});
