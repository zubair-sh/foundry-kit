// Runs the generated migrations in a real Postgres (PGlite) as different users, the way Supabase's API would.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { defineAccess } from "../src/access";
import { accessSchema } from "../src/access-schema";
import { buildRolesSql } from "../src/migrations";

const permissions = ["users.read", "users.manage", "billing.manage"] as const;
const access = defineAccess({
  main: {
    permissions,
    roles: { user: [], support: ["users.read", "users.manage"], admin: "*" },
    defaultRole: "user",
  },
});

const id = (n: number) => `00000000-0000-0000-0000-00000000000${n}`;
const [ali, sana, admin, support] = [id(1), id(2), id(3), id(4)];

// What a Supabase project has before any migration, including its broad default grants.
const supabase = `
  create role anon; create role authenticated; create role service_role bypassrls;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
  create schema auth;
  grant usage on schema auth to anon, authenticated, service_role;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, created_at timestamptz);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
`;

let db: PGlite;

/** Runs a query as a signed-in user, or as anon. */
async function as<T = Record<string, unknown>>(user: string | null, sql: string, params: unknown[] = []) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [user ?? ""]);
    await tx.exec(`set local role ${user ? "authenticated" : "anon"}`);
    return (await tx.query<T>(sql, params)).rows;
  });
}
const signUp = (user: string, email: string, meta: object = {}) =>
  db.query("insert into auth.users values ($1, $2, $3, now())", [user, email, JSON.stringify(meta)]);
const setRole = (by: string | null, user: string, role: string) =>
  as(by, "select public.set_user_role($1, $2)", [user, role]);
const rolesOf = async (user: string) =>
  (await db.query<{ role: string }>("select role from public.user_roles where user_id = $1", [user])).rows.map(
    (row) => row.role,
  );

beforeEach(async () => {
  db = new PGlite();
  await db.exec(supabase);
  await signUp(ali, "ali@example.com", { full_name: "Ali" }); // Existed before the migration.
  await db.exec(accessSchema);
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
