// Runs the real Supabase client against a stubbed network, with a locally verifiable (ES256) session.
import { NextRequest } from "next/server";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import { createAuthProxy } from "../src/proxy";

const proxy = createAuthProxy({ url: "https://ref.supabase.co", key: "k" }, { protectedPaths: ["/dashboard"] });
const user = { id: "00000000-0000-0000-0000-000000000001", aud: "authenticated", email: "a@b.co" };
const encode = (value: string | ArrayBuffer) =>
  Buffer.from(typeof value === "string" ? value : new Uint8Array(value)).toString("base64url");

let cookie: string;
let jwks: object;
let revoked: boolean;

beforeAll(async () => {
  const algorithm = { name: "ECDSA", namedCurve: "P-256" };
  const keys = await crypto.subtle.generateKey(algorithm, true, ["sign", "verify"]);
  jwks = { keys: [{ ...(await crypto.subtle.exportKey("jwk", keys.publicKey)), kid: "1", alg: "ES256" }] };
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const unsigned = `${encode(JSON.stringify({ alg: "ES256", kid: "1", typ: "JWT" }))}.${encode(JSON.stringify({ sub: user.id, exp }))}`;
  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    keys.privateKey,
    Buffer.from(unsigned),
  );
  const session = {
    access_token: `${unsigned}.${encode(signature)}`,
    refresh_token: "r",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: exp,
    user,
  };
  cookie = `sb-ref-auth-token=base64-${encode(JSON.stringify(session))}`;
});

beforeEach(() => {
  revoked = false;
  vi.stubGlobal("fetch", async (input: RequestInfo | URL) => {
    if (String(input).includes("jwks.json")) return Response.json(jwks);
    if (revoked) {
      const headers = { "X-Supabase-Api-Version": "2024-01-01" };
      return Response.json({ code: "session_not_found", message: "gone" }, { status: 403, headers });
    }
    return Response.json(user);
  });
});

const visit = async (path: string, signedIn: boolean) => {
  const headers: Record<string, string> = signedIn ? { cookie } : {};
  return proxy(new NextRequest(`https://app.test${path}`, { headers }));
};

it("sends signed-out visitors to sign-in and remembers the page", async () => {
  const response = await visit("/dashboard/orders?page=2", false);
  const target = new URL(response.headers.get("location")!);
  expect(target.pathname).toBe("/login");
  expect(target.searchParams.get("next")).toBe("/dashboard/orders?page=2");
});

it("leaves public pages alone", async () => {
  expect((await visit("/", false)).headers.get("location")).toBeNull();
  expect((await visit("/dashboards", false)).headers.get("location")).toBeNull();
});

it("lets signed-in users in, and past the sign-in pages", async () => {
  expect((await visit("/dashboard", true)).headers.get("location")).toBeNull();
  expect((await visit("/login", true)).headers.get("location")).toBe("https://app.test/dashboard");
});

it("keeps the error code when sending signed-in users on", async () => {
  const response = await visit("/login?error=link_invalid&next=%2Fx", true);
  expect(response.headers.get("location")).toBe("https://app.test/dashboard?error=link_invalid");
});

it("shows sign-in and clears the cookie when the session was revoked", async () => {
  revoked = true;
  const response = await visit("/login", true);
  expect(response.headers.get("location")).toBeNull();
  expect(response.cookies.get("sb-ref-auth-token")?.value).toBe("");
});
