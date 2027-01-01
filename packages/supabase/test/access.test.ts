import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { defineAccess, type PermissionOf, type RoleOf } from "../src/access";
import { accessSchema } from "../src/access-schema";
import { writeAccessMigrations } from "../src/migrations";

const access = defineAccess({
  main: { permissions: ["users.read", "users.manage"], roles: { user: [], admin: "*" }, defaultRole: "user" },
});

describe("defineAccess", () => {
  it('expands "*" to every permission', () => {
    expect(access.main.roles).toEqual({ user: [], admin: ["users.read", "users.manage"] });
  });

  it("always reserves the permissions that control access", () => {
    expect(access.main.reserved).toEqual(["users.manage"]);
  });

  it("turns names into types", () => {
    const permission: PermissionOf<typeof access> = "users.read";
    const role: RoleOf<typeof access> = "admin";
    // @ts-expect-error -- not a permission
    const wrongPermission: PermissionOf<typeof access> = "users.raed";
    // @ts-expect-error -- not a role
    const wrongRole: RoleOf<typeof access> = "amdin";
    expect([permission, role, wrongPermission, wrongRole]).toHaveLength(4);
  });

  it("rejects mistakes, in types and at runtime", () => {
    const main = { permissions: ["a"], roles: { user: [] }, defaultRole: "user" } as const;
    // @ts-expect-error -- unknown default role
    expect(() => defineAccess({ main: { ...main, defaultRole: "nobody" } })).toThrow("defaultRole");
    // @ts-expect-error -- unknown permission
    expect(() => defineAccess({ main: { ...main, roles: { user: ["b"] } } })).toThrow('unknown permission "b"');
    expect(() => defineAccess({ main: { ...main, permissions: ["a'; drop table x; --"] } })).toThrow("not a valid");
    expect(() => defineAccess({ main: { ...main, permissions: ["a", "a"] } })).toThrow("twice");
    expect(() => defineAccess({ main: { ...main, roles: { user: [], "custom-x": [] } } })).toThrow("custom-");
    // @ts-expect-error -- unknown reserved permission
    expect(() => defineAccess({ main: { ...main, reserved: ["b"] } })).toThrow('unknown permission "b"');
    const tenant = { name: "store", permissions: ["c"], roles: { owner: "*" }, creatorRole: "owner" } as const;
    // @ts-expect-error -- unknown creator role
    expect(() => defineAccess({ main, tenant: { ...tenant, creatorRole: "user" } })).toThrow("creatorRole");
    for (const name of ["user", "main", "x; drop", "Store", "a".repeat(25)])
      expect(() => defineAccess({ main, tenant: { ...tenant, name } })).toThrow("can't be a tenant name");
  });
});

describe("writeAccessMigrations", () => {
  const changed = defineAccess({
    main: {
      permissions: ["users.read", "users.manage"],
      roles: { user: [], support: [], admin: "*" },
      defaultRole: "user",
    },
  });
  const newDir = () => mkdtempSync(join(tmpdir(), "migrations-"));

  it("writes the tables once, then roles only when they change", () => {
    const dir = newDir();
    expect(writeAccessMigrations(access, { dir, check: true })).toHaveLength(3);
    expect(readdirSync(dir)).toEqual([]);

    expect(writeAccessMigrations(access, { dir })).toHaveLength(3);
    expect(readdirSync(dir).sort()).toEqual([
      expect.stringMatching(/^\d{14}_foundry_access_schema\.sql$/),
      expect.stringMatching(/^\d{14}_foundry_access_schema_2\.sql$/),
      expect.stringMatching(/^\d{14}_foundry_access_roles\.sql$/),
    ]);
    expect(writeAccessMigrations(access, { dir })).toEqual([]);

    const before = readdirSync(dir).map((file) => readFileSync(join(dir, file), "utf8"));
    expect(writeAccessMigrations(changed, { dir })).toEqual([expect.stringContaining("_foundry_access_roles.sql")]);
    const after = readdirSync(dir).map((file) => readFileSync(join(dir, file), "utf8"));
    expect(after).toHaveLength(4);
    expect(after).toEqual(expect.arrayContaining(before));
    // Going back is a change too: it is compared with the latest file, not with any file.
    expect(writeAccessMigrations(access, { dir })).toHaveLength(1);
  });

  it("comes after the app's own migrations, even ones dated in the future", () => {
    const dir = newDir();
    writeFileSync(join(dir, "29991231235959_future.sql"), "select 1;");
    writeAccessMigrations(access, { dir });
    const files = readdirSync(dir).sort();
    expect(files[0]).toBe("29991231235959_future.sql");
    expect(files[1]).toContain("_schema.sql");
    expect(files[2]).toContain("_schema_2.sql");
    expect(files[3]).toContain("_roles.sql");
  });

  it("adds what an app from an earlier version is missing", () => {
    const dir = newDir();
    writeFileSync(join(dir, "20270101000000_foundry_access_schema.sql"), accessSchema);
    writeFileSync(join(dir, "20270101000001_foundry_access_roles.sql"), "-- the previous format");
    const tenant = {
      name: "store",
      permissions: ["orders.read"],
      roles: { owner: "*" },
      creatorRole: "owner",
    } as const;
    const withTenant = defineAccess({
      main: { permissions: ["users.read"], roles: { user: [] }, defaultRole: "user" },
      tenant,
    });
    expect(writeAccessMigrations(withTenant, { dir }).map((path) => path.split("_foundry_")[1])).toEqual([
      "access_schema_2.sql",
      "stores_schema.sql",
      "access_roles.sql",
    ]);
    expect(writeAccessMigrations(withTenant, { dir })).toEqual([]);
    const renamed = { ...withTenant, tenant: { ...withTenant.tenant!, name: "team", plural: "teams" } };
    expect(() => writeAccessMigrations(renamed, { dir })).toThrow("already have another name");
  });
});
