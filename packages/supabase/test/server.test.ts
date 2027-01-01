import { AuthApiError, AuthRetryableFetchError } from "@supabase/supabase-js";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  verifyOtp: vi.fn(),
  exchangeCodeForSession: vi.fn(),
  getUser: vi.fn(),
}));
const jar = vi.hoisted(() => new Map<string, string>());
const rpc = vi.hoisted(() => vi.fn());
vi.mock("@supabase/ssr", () => ({ createServerClient: () => ({ auth, rpc }) }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => [],
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name) } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
  }),
  headers: async () => new Headers(),
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));
vi.mock("next/server", async (original) => ({ ...(await original<object>()), connection: async () => {} }));

import { defineAccess } from "../src/access";
import { AccessDeniedError, createServerAuth } from "../src/server";

const config = { url: "https://x.supabase.co", key: "k", siteUrl: "https://app.test" };
const { actions, authCallback } = createServerAuth(config);
const withConfirm = createServerAuth({ ...config, confirmPath: "/confirm" });
const credentials = { email: "a@b.co", password: "password1" };
const cooldown = new AuthApiError(
  "For security purposes, you can only request this after 42 seconds.",
  429,
  "over_email_send_rate_limit",
);

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

const location = async (handler: (request: NextRequest) => Promise<Response>, query: string) =>
  (await handler(new NextRequest(`https://app.test/auth/callback?${query}`))).headers.get("location");

describe("signIn", () => {
  it("returns to next, on this site only", async () => {
    auth.signInWithPassword.mockResolvedValue({ error: null });
    await expect(actions.signIn(credentials, "/orders?a=1")).rejects.toThrow("redirect:/orders?a=1");
    await expect(actions.signIn(credentials, "/\t/evil.com")).rejects.toThrow(/^redirect:\/dashboard$/);
  });
});

describe("forgotPassword", () => {
  it.each([
    ["the resend limit", cooldown],
    ["a mail server error", new AuthApiError("Error sending recovery email", 500, "unexpected_failure")],
  ])("hides %s, which only registered emails get", async (_, error) => {
    auth.resetPasswordForEmail.mockResolvedValue({ error });
    expect((await actions.forgotPassword(credentials)).error).toBeUndefined();
    expect(console.error).toHaveBeenCalledOnce();
  });

  it("reports errors that don't depend on the email", async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ error: new AuthApiError("", 429, "over_request_rate_limit") });
    expect(await actions.forgotPassword(credentials)).toEqual({ error: "rate_limited" });
    auth.resetPasswordForEmail.mockResolvedValue({ error: new AuthRetryableFetchError("fetch failed", 0) });
    expect(await actions.forgotPassword(credentials)).toEqual({ error: "unknown" });
  });
});

describe("signUp", () => {
  it("asks for an email link that returns to next", async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
    expect(await actions.signUp(credentials, "/orders")).toEqual({ needsConfirmation: true });
    expect(auth.signUp.mock.calls[0]![0].options.emailRedirectTo).toBe("https://app.test/auth/callback?next=%2Forders");
  });

  it("answers the same when the link was just sent, but reports the project's email limit", async () => {
    auth.signUp.mockResolvedValue({ data: {}, error: cooldown });
    expect(await actions.signUp(credentials)).toEqual({ needsConfirmation: true });
    const limit = new AuthApiError("email rate limit exceeded", 429, "over_email_send_rate_limit");
    auth.signUp.mockResolvedValue({ data: {}, error: limit });
    expect(await actions.signUp(credentials)).toEqual({ error: "rate_limited" });
  });
});

describe("signOut", () => {
  it("signs out this device only", async () => {
    auth.signOut.mockResolvedValue({ error: null });
    await expect(actions.signOut()).rejects.toThrow("redirect:/login");
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
  });
});

describe("authCallback", () => {
  it("verifies email links at once without confirmPath", async () => {
    auth.verifyOtp.mockResolvedValue({ error: null });
    expect(await location(authCallback(), "token_hash=t&type=email&next=%2Forders")).toBe("https://app.test/orders");
  });

  it("leaves the token unused and opens confirmPath when it is set", async () => {
    const url = await location(withConfirm.authCallback(), "token_hash=t&type=recovery&next=%2Freset-password");
    expect(url).toBe("https://app.test/confirm?token_hash=t&type=recovery&next=%2Freset-password");
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });

  it("still exchanges OAuth codes at once", async () => {
    auth.exchangeCodeForSession.mockResolvedValue({ error: null });
    expect(await location(withConfirm.authCallback(), "code=c&next=%2Forders")).toBe("https://app.test/orders");
  });

  it("takes next from the email's redirect_to, on this site only", async () => {
    auth.verifyOtp.mockResolvedValue({ error: null });
    const link = (next: string) =>
      new URLSearchParams({
        token_hash: "t",
        type: "email",
        next: "/dashboard",
        redirect_to: `https://app.test/auth/callback?next=${encodeURIComponent(next)}`,
      }).toString();
    expect(await location(authCallback(), link("/orders?a=1&b=2"))).toBe("https://app.test/orders?a=1&b=2");
    expect(await location(authCallback(), link("//evil.com"))).toBe("https://app.test/dashboard");
    expect(await location(authCallback(), "token_hash=t&type=email&next=%2Fa&redirect_to=https%3A%2F%2Fapp.test")).toBe(
      "https://app.test/a",
    );
  });

  it("sends broken links to sign-in", async () => {
    expect(await location(authCallback(), "token_hash=t&type=nonsense")).toBe(
      "https://app.test/login?error=link_invalid",
    );
  });
});

describe("confirmLink", () => {
  it("verifies the token, then opens next", async () => {
    auth.verifyOtp.mockResolvedValue({ error: null });
    await expect(actions.confirmLink({ tokenHash: "t", type: "email" }, "/orders")).rejects.toThrow("redirect:/orders");
    expect(auth.verifyOtp).toHaveBeenCalledWith({ type: "email", token_hash: "t" });
  });

  it("reports missing and expired tokens", async () => {
    expect(await actions.confirmLink({ tokenHash: "", type: "email" })).toEqual({ error: "link_invalid" });
    auth.verifyOtp.mockResolvedValue({ error: new AuthApiError("", 403, "otp_expired") });
    expect(await actions.confirmLink({ tokenHash: "t", type: "email" })).toEqual({ error: "link_invalid" });
  });
});

describe("roles and permissions", () => {
  const { getAccess, hasPermission, requirePermission, setUserRole } = createServerAuth(
    config,
    defineAccess({
      main: { permissions: ["users.read", "users.manage"], roles: { user: [], admin: "*" }, defaultRole: "user" },
    }),
  );
  const user = { id: "00000000-0000-0000-0000-000000000001" };
  const signedIn = (permissions: string[]) => {
    auth.getUser.mockResolvedValue({ data: { user } });
    rpc.mockResolvedValue({ data: { roles: ["user"], permissions }, error: null });
  };

  it("sends signed-out visitors to sign-in without asking for permissions", async () => {
    auth.getUser.mockResolvedValue({ data: { user: null } });
    expect(await getAccess()).toBeNull();
    expect(await hasPermission("users.read")).toBe(false);
    await expect(requirePermission("users.read")).rejects.toThrow("redirect:/login");
    expect(rpc).not.toHaveBeenCalled();
  });

  it("requires the exact permission", async () => {
    signedIn(["users.read"]);
    expect((await requirePermission("users.read")).user).toEqual(user);
    await expect(requirePermission("users.manage")).rejects.toThrow(AccessDeniedError);
    // @ts-expect-error -- not a permission
    expect(await hasPermission("users.raed")).toBe(false);
  });

  it("grants nothing when the database can't answer", async () => {
    signedIn([]);
    rpc.mockResolvedValue({ data: null, error: { code: "PGRST202", message: "no function" } });
    expect(await getAccess()).toEqual({ user, roles: [], permissions: [], tenants: [], failed: true });
    expect(console.error).toHaveBeenCalledOnce();
  });

  it("turns database errors into codes", async () => {
    const change = { userId: user.id, role: "admin" } as const;
    rpc.mockResolvedValue({ error: null });
    expect(await setUserRole(change)).toEqual({ error: undefined });
    expect(rpc).toHaveBeenCalledWith("set_user_role", { target_user: user.id, new_role: "admin" });
    for (const [error, code] of [
      [{ code: "P0001", message: "last_admin" }, "last_admin"],
      [{ code: "42501", message: "permission denied for function set_user_role" }, "not_allowed"],
      [{ code: "08006", message: "connection failure" }, "unknown"],
    ] as const) {
      rpc.mockResolvedValue({ error });
      expect(await setUserRole(change)).toEqual({ error: code });
    }
    expect(await setUserRole({ ...change, userId: "nope" })).toEqual({ error: "not_found" });
  });
});

describe("tenants", () => {
  const { getCurrentTenant, setCurrentTenant, hasTenantPermission, requireTenantPermission, tenants, roles } =
    createServerAuth(
      config,
      defineAccess({
        main: { permissions: ["roles.manage"], roles: { user: [], admin: "*" }, defaultRole: "user" },
        tenant: {
          name: "store",
          permissions: ["orders.read", "store.manage"],
          roles: { owner: "*" },
          creatorRole: "owner",
        },
      }),
    );
  const id = (n: number) => `00000000-0000-0000-0000-00000000000${n}`;
  const first = { id: id(1), name: "First", role: "owner", permissions: ["orders.read", "store.manage"] };
  const second = { id: id(2), name: "Second", role: "custom-1", permissions: ["orders.read"] };
  const signedIn = (...list: object[]) => {
    auth.getUser.mockResolvedValue({ data: { user: { id: id(9) } } });
    rpc.mockResolvedValue({ data: { roles: ["user"], permissions: [], tenants: list }, error: null });
  };
  beforeEach(() => jar.clear());

  it("use the chosen store, only if the user is in it", async () => {
    signedIn(first, second);
    expect(await getCurrentTenant()).toEqual(first);
    await setCurrentTenant(second.id);
    expect(await getCurrentTenant()).toEqual(second);
    expect(await hasTenantPermission("store.manage")).toBe(false);
    await setCurrentTenant(id(3));
    expect(await getCurrentTenant()).toEqual(first);
    expect(await setCurrentTenant("nope")).toEqual({ error: "not_found" });
    signedIn();
    expect(await getCurrentTenant()).toBeNull();
    expect(await hasTenantPermission("orders.read")).toBe(false);
  });

  it("check the store that was asked for, not the current one", async () => {
    signedIn(first, second);
    expect(await requireTenantPermission(first.id, "store.manage")).toEqual(first);
    await expect(requireTenantPermission(second.id, "store.manage")).rejects.toThrow(AccessDeniedError);
    await expect(requireTenantPermission(id(3), "orders.read")).rejects.toThrow(AccessDeniedError);
    auth.getUser.mockResolvedValue({ data: { user: null } });
    await expect(requireTenantPermission(first.id, "orders.read")).rejects.toThrow("redirect:/login");
  });

  it("return new ids, and short codes for errors", async () => {
    rpc.mockResolvedValue({ data: id(4), error: null });
    expect(await tenants.create({ name: "Shop" })).toEqual({ error: undefined, tenantId: id(4) });
    expect(await roles.save({ scope: "tenant", name: "Packer", permissions: [] })).toEqual({
      error: undefined,
      key: id(4),
    });
    expect(rpc).toHaveBeenLastCalledWith("save_role", expect.objectContaining({ role_scope: "store", role_key: null }));
    await roles.save({ tenantId: id(1), name: "Packer", permissions: [] });
    expect(rpc).toHaveBeenLastCalledWith("save_store_role", expect.objectContaining({ target_store: id(1) }));
    rpc.mockResolvedValue({ data: null, error: { code: "P0001", message: "last_owner" } });
    expect(await tenants.removeMember({ tenantId: id(1), userId: id(2) })).toEqual({ error: "last_owner" });
    rpc.mockResolvedValue({ data: null, error: { code: "23503", message: "violates foreign key" } });
    expect(await tenants.invite({ tenantId: id(1), email: "a@b.co", role: "gone" })).toEqual({ error: "not_found" });
    rpc.mockClear();
    expect(await tenants.acceptInvitation({ invitationId: "x" })).toMatchObject({ error: "not_found" });
    expect(rpc).not.toHaveBeenCalled();
  });
});
