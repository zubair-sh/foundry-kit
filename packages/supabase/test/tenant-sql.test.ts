import { beforeEach, describe, expect, it } from "vitest";
import { defineAccess } from "../src/access";
import { accessSchema } from "../src/access-schema";
import { buildRolesSql } from "../src/migrations";
import { rolesSchema } from "../src/roles-schema";
import { tenantSchema } from "../src/tenant-schema";
import { createDatabase, id } from "./database";

const access = defineAccess({
  main: { permissions: ["users.manage", "roles.manage"], roles: { user: [], admin: "*" }, defaultRole: "user" },
  tenant: {
    name: "store",
    permissions: ["orders.read", "members.read", "members.manage", "roles.manage", "store.manage"],
    roles: {
      owner: "*",
      lead: ["orders.read", "members.read", "members.manage"],
      manager: ["orders.read", "members.read"],
      staff: ["orders.read"],
    },
    creatorRole: "owner",
  },
});

const [owner, lead, staff, outsider, admin] = [id(1), id(2), id(3), id(4), id(5)];
const email = (user: string) => `${user.at(-1)}@example.com`;
let { db, as, signUp } = {} as Awaited<ReturnType<typeof createDatabase>>;
let store: string;

const call = async <T>(by: string | null, name: string, ...args: unknown[]) =>
  (await as<{ value: T }>(by, `select public.${name}(${args.map((_, i) => `$${i + 1}`).join()}) as value`, args))[0]
    ?.value as T;
const invite = async (by: string | null, to: string, role: string) => {
  await call(by, "invite_to_store", store, to, role);
  const { rows } = await db.query<{ id: string }>("select id from public.store_invitations where email = lower($1)", [
    to,
  ]);
  return rows[0]!.id;
};
const join = async (user: string, role: string) =>
  call(user, "accept_store_invitation", await invite(owner, email(user), role));
const setRole = (by: string, user: string, role: string) => call(by, "set_store_member_role", store, user, role);
const removeMember = (by: string, user: string) => call(by, "remove_store_member", store, user);
const roles = async () =>
  Object.fromEntries(
    (
      await db.query<{ user_id: string; role: string }>(
        "select user_id, role from public.store_members where store_id = $1",
        [store],
      )
    ).rows.map((row) => [row.user_id, row.role]),
  );

beforeEach(async () => {
  ({ db, as, signUp } = await createDatabase());
  for (const sql of [accessSchema, rolesSchema, tenantSchema(access.tenant!), buildRolesSql(access)])
    await db.exec(sql);
  for (const user of [owner, lead, staff, outsider, admin]) await signUp(user, email(user));
  await db.query("update public.user_roles set role = 'admin' where user_id = $1", [admin]);
  store = await call(owner, "create_store", " Shop ");
  await join(lead, "lead");
  await join(staff, "staff");
});

describe("stores", () => {
  it("make their creator the owner", async () => {
    const mine = await call<{ tenants: object[] }>(owner, "my_access");
    expect(mine.tenants).toEqual([
      {
        id: store,
        name: "Shop",
        role: "owner",
        permissions: ["members.manage", "members.read", "orders.read", "roles.manage", "store.manage"],
      },
    ]);
  });

  it("are invisible to everyone else, admins included", async () => {
    for (const user of [outsider, admin]) {
      for (const table of ["stores", "store_members", "store_invitations"])
        expect(await as(user, `select * from public.${table}`)).toEqual([]);
      expect(await as(user, "select * from public.store_member_list($1)", [store])).toEqual([]);
      expect((await call<{ tenants: object[] }>(user, "my_access")).tenants).toEqual([]);
      await expect(call(user, "rename_store", store, "Mine")).rejects.toThrow("not_allowed");
      await expect(invite(user, "x@example.com", "staff")).rejects.toThrow("not_allowed");
      await expect(setRole(user, staff, "owner")).rejects.toThrow("not_allowed");
      await expect(removeMember(user, staff)).rejects.toThrow("not_allowed");
    }
  });

  it("can't be changed by writing to the tables", async () => {
    for (const sql of [
      "update public.stores set name = 'x'",
      "update public.store_members set role = 'owner'",
      "delete from public.store_members",
      `insert into public.store_members (store_id, user_id, role) values ('${store}', '${outsider}', 'owner')`,
      `insert into public.store_invitations (store_id, email, role) values ('${store}', 'x@example.com', 'owner')`,
    ])
      for (const user of [owner, outsider]) await expect(as(user, sql)).rejects.toThrow("permission denied");
  });

  it("give signed-out visitors nothing", async () => {
    for (const table of ["stores", "store_members", "store_invitations"])
      await expect(as(null, `select * from public.${table}`)).rejects.toThrow("permission denied");
    const { rows } = await db.query<{ proname: string }>(
      `select proname from pg_proc where pronamespace = 'public'::regnamespace
        and has_function_privilege('anon', oid, 'execute')`,
    );
    expect(rows).toEqual([]);
  });

  it("need a name, and are limited per person", async () => {
    await expect(call(owner, "create_store", "  ")).rejects.toThrow("invalid_name");
    await expect(call(owner, "rename_store", store, "x".repeat(81))).rejects.toThrow("invalid_name");
    await expect(call(lead, "rename_store", store, "Mine")).rejects.toThrow("not_allowed");
    await call(owner, "rename_store", store, "New");
    for (let i = 0; i < 9; i++) await call(owner, "create_store", "More");
    await expect(call(owner, "create_store", "More")).rejects.toThrow("limit_reached");
  });

  it("scope other tables with store_ids_with", async () => {
    await db.exec(`create table public.orders (store_id uuid);
      alter table public.orders enable row level security;
      create policy "read" on public.orders for select to authenticated
        using (store_id in (select private.store_ids_with('orders.read')));`);
    const other = await call(outsider, "create_store", "Other");
    await db.query("insert into public.orders values ($1), ($2)", [store, other]);
    expect(await as(staff, "select * from public.orders")).toEqual([{ store_id: store }]);
    expect(await as(outsider, "select * from public.orders")).toEqual([{ store_id: other }]);
    expect(await as(admin, "select * from public.orders")).toEqual([]);
  });
});

describe("members", () => {
  it("are listed for members.read, without private columns", async () => {
    const list = await as(lead, "select * from public.store_member_list($1)", [store]);
    expect(list).toHaveLength(3);
    expect(Object.keys(list[0]!)).toEqual(["user_id", "email", "full_name", "role", "joined_at"]);
    expect(await as(staff, "select * from public.store_member_list($1)", [store])).toEqual([]);
    expect(await as(staff, "select user_id from public.store_members")).toEqual([{ user_id: staff }]);
    expect(await as(lead, "select id from public.users")).toEqual([{ id: lead }]);
  });

  it("can't get or lose permissions the caller doesn't have", async () => {
    await setRole(lead, staff, "manager");
    for (const user of [staff, lead]) await expect(setRole(lead, user, "owner")).rejects.toThrow("not_allowed");
    await expect(setRole(lead, owner, "staff")).rejects.toThrow("not_allowed");
    await expect(removeMember(lead, owner)).rejects.toThrow("not_allowed");
    await expect(setRole(staff, staff, "owner")).rejects.toThrow("not_allowed");
    expect(await roles()).toEqual({ [owner]: "owner", [lead]: "lead", [staff]: "manager" });
  });

  it("can leave, but a store keeps an owner", async () => {
    await removeMember(staff, staff);
    await expect(removeMember(owner, owner)).rejects.toThrow("last_owner");
    await expect(setRole(owner, owner, "staff")).rejects.toThrow("last_owner");
    await setRole(owner, lead, "owner");
    await removeMember(lead, owner);
    expect(await roles()).toEqual({ [lead]: "owner" });
  });

  it("must exist, and so must the role", async () => {
    await expect(setRole(owner, outsider, "staff")).rejects.toThrow("not_found");
    await expect(setRole(owner, staff, "user")).rejects.toThrow("not_found");
    await expect(removeMember(owner, outsider)).rejects.toThrow("not_found");
  });
});

describe("invitations", () => {
  it("show up for the invited address and work once", async () => {
    const invitation = await invite(lead, " 4@Example.com ".trim(), "manager");
    expect(await as(outsider, "select id, store_name, role from public.my_store_invitations()")).toEqual([
      { id: invitation, store_name: "Shop", role: "manager" },
    ]);
    expect(await call(outsider, "accept_store_invitation", invitation)).toBe(store);
    expect((await roles())[outsider]).toBe("manager");
    await removeMember(owner, outsider);
    await expect(call(outsider, "accept_store_invitation", invitation)).rejects.toThrow("not_found");
  });

  it("don't work for another, unconfirmed or late account", async () => {
    const invitation = await invite(owner, email(outsider), "staff");
    for (const name of ["accept_store_invitation", "decline_store_invitation"])
      await expect(call(admin, name, invitation)).rejects.toThrow("not_found");

    await db.query("update auth.users set email_confirmed_at = null where id = $1", [outsider]);
    expect(await as(outsider, "select * from public.my_store_invitations()")).toEqual([]);
    await expect(call(outsider, "accept_store_invitation", invitation)).rejects.toThrow("not_found");

    await db.query("update auth.users set email_confirmed_at = now() where id = $1", [outsider]);
    await db.exec("update public.store_invitations set expires_at = now() - interval '1 second'");
    expect(await as(outsider, "select * from public.my_store_invitations()")).toEqual([]);
    await expect(call(outsider, "accept_store_invitation", invitation)).rejects.toThrow("not_found");
    expect(await roles()).not.toHaveProperty(outsider);
  });

  it("can't offer more than the sender has, or replace one that does", async () => {
    await expect(invite(lead, "x@example.com", "owner")).rejects.toThrow("not_allowed");
    await invite(owner, "x@example.com", "owner");
    await expect(invite(lead, "x@example.com", "staff")).rejects.toThrow("not_allowed");
    await expect(invite(staff, "y@example.com", "staff")).rejects.toThrow("not_allowed");
  });

  it("answer the same whether or not the address has an account", async () => {
    expect(await call(owner, "invite_to_store", store, email(outsider), "staff")).toBe(
      await call(owner, "invite_to_store", store, "nobody@example.com", "staff"),
    );
    await expect(invite(owner, email(staff), "staff")).rejects.toThrow("already_member");
    for (const address of ["nope", "a b@c.co", "", null])
      await expect(call(owner, "invite_to_store", store, address, "staff")).rejects.toThrow("invalid_email");
  });

  it("are replaced, cancelled and declined", async () => {
    const first = await invite(owner, email(outsider), "staff");
    expect(await invite(owner, email(outsider), "manager")).toBe(first);
    await expect(call(staff, "cancel_store_invitation", first)).rejects.toThrow("not_found");
    await call(lead, "cancel_store_invitation", first);
    await call(outsider, "decline_store_invitation", await invite(owner, email(outsider), "staff"));
    expect(await as(owner, "select * from public.store_invitations")).toEqual([]);
  });

  it("end when the sender leaves or changes role", async () => {
    await invite(lead, "a@example.com", "staff");
    await setRole(owner, lead, "staff");
    expect(await as(owner, "select * from public.store_invitations")).toEqual([]);
    await setRole(owner, lead, "lead");
    await invite(lead, "a@example.com", "staff");
    await removeMember(owner, lead);
    expect(await as(owner, "select * from public.store_invitations")).toEqual([]);
  });
});

describe("main roles and permissions", () => {
  it("are out of reach for everyone in a store, owners included", async () => {
    for (const user of [owner, lead, staff]) {
      for (const table of ["roles", "permissions", "role_permissions"])
        expect(await as(user, `select distinct scope from public.${table}`)).toEqual([{ scope: "store" }]);
      for (const scope of ["main", "store"])
        await expect(call(user, "save_role", scope, null, "Mine", null, [])).rejects.toThrow("not_allowed");
      await expect(call(user, "delete_role", "main", "admin")).rejects.toThrow("not_allowed");
      await expect(call(user, "set_user_role", user, "admin")).rejects.toThrow("not_allowed");
      await expect(call(owner, "set_store_member_role", store, user, "admin")).rejects.toThrow("not_found");
      await expect(invite(owner, "x@example.com", "admin")).rejects.toThrow("not_found");
      expect(await call(user, "my_access")).toMatchObject({ roles: ["user"], permissions: [] });
    }
  });
});

describe("roles of one store", () => {
  const save = (by: string, permissions: string[], { key = null as string | null, name = "Packer", to = store } = {}) =>
    call<string>(by, "save_store_role", to, key, name, null, permissions);
  const visible = async (user: string) =>
    (await as<{ key: string }>(user, "select key from public.roles where tenant_id is not null")).map(({ key }) => key);

  it("are made by its owner, given out, changed at once and deleted", async () => {
    const packer = await save(owner, ["orders.read"]);
    await setRole(owner, staff, packer);
    expect(await as(staff, "select * from public.store_member_list($1)", [store])).toEqual([]);
    await save(owner, ["members.read"], { key: packer });
    expect(await as(staff, "select * from public.store_member_list($1)", [store])).toHaveLength(3);
    await expect(call(owner, "delete_store_role", store, packer)).rejects.toThrow("role_in_use");
    await db.exec(buildRolesSql(access));
    expect((await roles())[staff]).toBe(packer);
    await setRole(owner, staff, "staff");
    await call(owner, "delete_store_role", store, packer);
    expect(await visible(owner)).toEqual([]);
  });

  it("stay inside that store", async () => {
    const other = await call<string>(outsider, "create_store", "Other");
    const packer = await save(owner, ["orders.read"]);
    expect(await visible(staff)).toEqual([packer]);
    for (const user of [outsider, admin]) {
      expect(await visible(user)).toEqual([]);
      expect(await as(user, "select * from public.role_permissions where role = $1", [packer])).toEqual([]);
      await expect(save(user, [], { key: packer })).rejects.toThrow("not_allowed");
      await expect(call(user, "delete_store_role", store, packer)).rejects.toThrow("not_allowed");
    }
    // The owner of another store, working in their own.
    await expect(save(outsider, [], { key: packer, to: other })).rejects.toThrow("not_found");
    await expect(call(outsider, "delete_store_role", other, packer)).rejects.toThrow("not_found");
    await expect(call(outsider, "invite_to_store", other, "x@example.com", packer)).rejects.toThrow("not_found");
    await expect(call(outsider, "set_store_member_role", other, outsider, packer)).rejects.toThrow("not_found");
    // Names don't clash between stores, so one store can't find out another's.
    await save(outsider, [], { to: other });
    await expect(save(owner, [])).rejects.toThrow("name_taken");
    // An admin's shared roles live apart from them.
    await expect(call(admin, "save_role", "store", packer, "X", null, [])).rejects.toThrow("not_found");
    await expect(call(admin, "delete_role", "store", packer)).rejects.toThrow("not_found");
    expect(await as(admin, "select * from public.role_counts() where role = $1", [packer])).toEqual([]);
  });

  it("can't touch main, shared or built-in roles, or use their permissions", async () => {
    const shared = await call<string>(admin, "save_role", "store", null, "Shared", null, []);
    for (const key of ["owner", "staff"]) {
      await expect(save(owner, [], { key })).rejects.toThrow("not_allowed");
      await expect(call(owner, "delete_store_role", store, key)).rejects.toThrow("not_allowed");
    }
    for (const key of ["admin", "user", "custom-missing"]) {
      await expect(save(owner, [], { key })).rejects.toThrow("not_found");
      await expect(call(owner, "delete_store_role", store, key)).rejects.toThrow("not_found");
    }
    await expect(save(owner, [], { key: shared })).rejects.toThrow("not_found");
    await expect(call(owner, "delete_store_role", store, shared)).rejects.toThrow("not_found");
    await expect(save(owner, ["users.manage"])).rejects.toThrow("not_found");
    for (const permission of ["roles.manage", "store.manage"])
      await expect(save(owner, [permission])).rejects.toThrow("not_allowed");
    for (const user of [lead, staff]) await expect(save(user, [])).rejects.toThrow("not_allowed");
    await expect(save(owner, [], { name: "Owner" })).rejects.toThrow("name_taken");
  });

  it("go away with the store", async () => {
    const packer = await save(owner, ["orders.read"]);
    await setRole(owner, staff, packer);
    await invite(owner, "x@example.com", packer);
    await db.query("delete from public.stores where id = $1", [store]);
    expect((await db.query("select * from public.roles where tenant_id is not null")).rows).toEqual([]);
  });
});

it("takes its names from the config", async () => {
  const clinic = defineAccess({
    main: { permissions: [], roles: { user: [] }, defaultRole: "user" },
    tenant: {
      name: "pharmacy",
      plural: "pharmacies",
      permissions: ["pharmacy.manage"],
      roles: { chief: "*" },
      creatorRole: "chief",
    },
  });
  ({ db, as, signUp } = await createDatabase());
  for (const sql of [accessSchema, rolesSchema, tenantSchema(clinic.tenant!), buildRolesSql(clinic)])
    await db.exec(sql);
  await signUp(owner, email(owner));
  const created = await call(owner, "create_pharmacy", "Shifa");
  await call(owner, "rename_pharmacy", created, "Shifa 2");
  expect(await as(owner, "select id, name from public.pharmacies")).toEqual([{ id: created, name: "Shifa 2" }]);
  expect(tenantSchema(clinic.tenant!)).not.toMatch(/store|[{](one|many)[}]/i);
});

describe("store roles admins create", () => {
  const save = (by: string, permissions: string[], key: string | null = null) =>
    call<string>(by, "save_role", "store", key, "Packer", null, permissions);

  it("work in every store and change at once", async () => {
    // An admin can use store permissions they don't have themselves, but not the owner's.
    await expect(save(admin, ["store.manage"])).rejects.toThrow("not_allowed");
    await expect(save(owner, ["orders.read"])).rejects.toThrow("not_allowed");
    const packer = await save(admin, ["orders.read"]);
    await setRole(owner, staff, packer);
    expect(await as(staff, "select * from public.store_member_list($1)", [store])).toEqual([]);
    await save(admin, ["members.read"], packer);
    expect(await as(staff, "select * from public.store_member_list($1)", [store])).toHaveLength(3);
    expect(await as(admin, "select people from public.role_counts() where role = $1", [packer])).toEqual([
      { people: 1 },
    ]);
    await expect(call(admin, "delete_role", "store", packer)).rejects.toThrow("role_in_use");
    await db.exec(buildRolesSql(access));
    expect((await roles())[staff]).toBe(packer);
  });

  it("take their invitations with them", async () => {
    const packer = await save(admin, ["orders.read"]);
    await invite(owner, "x@example.com", packer);
    await call(admin, "delete_role", "store", packer);
    expect(await as(owner, "select * from public.store_invitations")).toEqual([]);
  });
});
