// @foundry-kit/supabase/server: Supabase in Server Components, server actions and route handlers (Next.js).
import { createServerClient } from "@supabase/ssr";
import type { AuthError, EmailOtpType, Provider, SupabaseClient, User } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection, NextResponse, type NextRequest } from "next/server";
import { cache } from "react";
import { ACCESS_ERROR_CODES, type Access, type AccessErrorCode, type AccessResult } from "./access";
import { toAuthErrorCode, type AuthErrorCode, type AuthFormResult, type AuthResult } from "./auth-errors";
import { resolved, safePath, type SupabaseConfig } from "./config";

export type AuthCallbackOptions = {
  /** Where to go when the link has no `next` (default: config.homePath). */
  fallback?: string;
  /** Where to go when the link is invalid or expired; gets `?error=<code>` (default: config.loginPath). */
  errorPath?: string;
};

/**
 * Server helpers bound to your config. Create them once and export them:
 *
 * ```ts
 * // src/lib/supabase.ts
 * export const { createClient, getUser, requireUser, signInWithPassword, signUp, signOut,
 *   sendPasswordReset, updatePassword, signInWithOAuth, authCallback } = createServerAuth(supabaseConfig);
 * ```
 *
 * The auth helpers return `{ error?: AuthErrorCode }`; call them from your own server actions.
 *
 * Pass your `defineAccess` result as well to get `getAccess`, `hasPermission`, `requirePermission`, `roles` and
 * `tenants` with your own permission names. They need the migrations from `@foundry-kit/supabase/migrations`.
 */
export function createServerAuth<Permission extends string = string, TenantPermission extends string = string>(
  config: SupabaseConfig,
  // Only its types are used: the database decides who may do what.
  access?: Access<Permission, string, TenantPermission, string>,
) {
  const paths = resolved(config);

  /**
   * Supabase client bound to this request's cookies. Create one per request; don't share it.
   * Pass your generated types for typed queries: `createClient<Database>()`.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the same default as supabase-js
  async function createClient<Database = any>(): Promise<SupabaseClient<Database>> {
    // A session belongs to one request: never prerender it. Supabase also reads the clock to check expiry,
    // which Cache Components rejects during prerendering (and cookies() alone doesn't defer with partial prefetching).
    await connection();
    const cookieStore = await cookies();
    return createServerClient(config.url, config.key, {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
          } catch {
            // Server Components can't set cookies; the proxy refreshes the session instead.
          }
        },
      },
    }) as unknown as SupabaseClient<Database>;
  }

  /** The signed-in user (checked with Supabase), or null. Asks Supabase once per render, however often it's called. */
  const getUser = cache(async (): Promise<User | null> => {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return data.user;
  });

  /** The signed-in user; otherwise redirects to `loginPath` (default "/login"). Use at the top of protected pages. */
  async function requireUser(loginPath = paths.loginPath): Promise<User> {
    const user = await getUser();
    if (!user) redirect(loginPath);
    return user;
  }

  /* ------------------------------------------------------------------------------------------------
   * Roles and permissions.
   * ----------------------------------------------------------------------------------------------*/

  /**
   * The signed-in user with their roles, permissions and tenants, or null when signed out. One database call per
   * render. If the database can't answer, the user has no permissions and the reason is logged.
   */
  const getAccess = cache(async (): Promise<UserAccess<Permission, TenantPermission> | null> => {
    const user = await getUser();
    if (!user) return null;
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("my_access");
    if (error) console.error(`[@foundry-kit/supabase] Could not read permissions: ${error.code} ${error.message}`);
    const granted = error ? null : (data as Partial<UserAccess<Permission, TenantPermission>> | null);
    return {
      user,
      roles: granted?.roles ?? [],
      permissions: granted?.permissions ?? [],
      tenants: granted?.tenants ?? [],
      failed: Boolean(error),
    };
  });

  /** Whether the signed-in user has a main permission; false when signed out. */
  async function hasPermission(permission: Permission): Promise<boolean> {
    return (await getAccess())?.permissions.includes(permission) ?? false;
  }

  /**
   * For the top of server actions and route handlers: returns the user's access, redirects to sign-in when signed
   * out, and throws `AccessDeniedError` without the permission.
   */
  async function requirePermission(permission: Permission): Promise<UserAccess<Permission, TenantPermission>> {
    const access = await getAccess();
    if (!access) redirect(paths.loginPath);
    if (!access.permissions.includes(permission)) throw new AccessDeniedError(permission);
    return access;
  }

  /**
   * The tenant the signed-in user is working in: the one they chose with `setCurrentTenant`, else their first. Null
   * without a tenant. The cookie only picks among the user's own tenants, so changing it by hand gives nothing.
   */
  const getCurrentTenant = cache(async (): Promise<TenantAccess<TenantPermission> | null> => {
    const tenants = (await getAccess())?.tenants ?? [];
    const chosen = (await cookies()).get(TENANT_COOKIE)?.value;
    return tenants.find((tenant) => tenant.id === chosen) ?? tenants[0] ?? null;
  });

  /** Remembers which tenant the user is working in. Call it from a server action. */
  async function setCurrentTenant(tenantId: string): Promise<AccessResult> {
    if (!isUuid(tenantId)) return { error: "not_found" };
    (await cookies()).set(TENANT_COOKIE, tenantId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    return {};
  }

  /** Whether the signed-in user has a permission in their current tenant. */
  async function hasTenantPermission(permission: TenantPermission): Promise<boolean> {
    return (await getCurrentTenant())?.permissions.includes(permission) ?? false;
  }

  /**
   * For the top of server actions: returns the tenant, redirects to sign-in when signed out, and throws
   * `AccessDeniedError` without the permission there. Take the id from the form rather than the current tenant, so a
   * second tab can't change the wrong one.
   */
  async function requireTenantPermission(
    tenantId: string,
    permission: TenantPermission,
  ): Promise<TenantAccess<TenantPermission>> {
    const access = await getAccess();
    if (!access) redirect(paths.loginPath);
    const tenant = access.tenants.find(({ id }) => id === tenantId);
    if (!tenant?.permissions.includes(permission)) throw new AccessDeniedError(permission);
    return tenant;
  }

  /** Runs one of the database functions that check permissions themselves, and turns its error into a code. */
  async function change(name: string, args: Record<string, unknown>, ids: unknown[] = []) {
    // Values come from the browser. Postgres would reject a malformed id too, but with a less useful error.
    if (!ids.every(isUuid)) return { error: "not_found" as const, data: null };
    const supabase = await createClient();
    const { data, error } = await supabase.rpc(name, args);
    return { error: toAccessErrorCode(error), data: error ? null : (data as string | null) };
  }
  const result = async (changed: ReturnType<typeof change>): Promise<AccessResult> => ({
    error: (await changed).error,
  });

  /**
   * Gives a user one main role, replacing the ones they had. The database checks that the caller has `users.manage`
   * and every permission involved, and that someone with `users.manage` remains.
   */
  async function setUserRole({ userId, role }: { userId: string; role: string }): Promise<AccessResult> {
    return result(change("set_user_role", { target_user: userId, new_role: role }, [userId]));
  }

  /**
   * Changes to roles created in the app; built-in roles can't change. With `tenantId` the role exists in that tenant
   * only, and the database checks for `roles.manage` there. Without it, for the main `roles.manage`: the role is then
   * a main one, or with `scope: "tenant"` one that every tenant can use.
   */
  const roles = {
    /** Creates a role, or changes the one with `key`. Everyone who has it is affected at once. */
    async save(
      values: RoleTarget & { key?: string; name: string; description?: string; permissions: string[] },
    ): Promise<AccessResult & { key?: string }> {
      const role = {
        role_key: values.key ?? null,
        role_name: values.name,
        role_description: values.description ?? null,
        role_permissions: values.permissions,
      };
      const { error, data } =
        values.tenantId === undefined
          ? await change("save_role", { role_scope: scopeOf(values), ...role })
          : await change(`save_${one()}_role`, { [`target_${one()}`]: values.tenantId, ...role }, [values.tenantId]);
      return { error, key: data ?? undefined };
    },
    /** Deletes a role nobody has; otherwise `role_in_use`. */
    async delete(values: RoleTarget & { key: string }): Promise<AccessResult> {
      const role = { role_key: values.key };
      return result(
        values.tenantId === undefined
          ? change("delete_role", { role_scope: scopeOf(values), ...role })
          : change(`delete_${one()}_role`, { [`target_${one()}`]: values.tenantId, ...role }, [values.tenantId]),
      );
    },
  };

  /** The tenant's name, which its database functions carry. */
  function one() {
    if (!access?.tenant) throw new Error("@foundry-kit/supabase: defineAccess has no `tenant` section.");
    return access.tenant.name;
  }
  const scopeOf = ({ scope }: RoleTarget) => (scope === "tenant" ? one() : "main");

  /** Changes to tenants, members and invitations. The database checks the caller's permissions in that tenant. */
  const tenants = {
    /** Creates a tenant with the caller as its owner. */
    async create({ name }: { name: string }): Promise<AccessResult & { tenantId?: string }> {
      const { error, data } = await change(`create_${one()}`, { [`${one()}_name`]: name });
      return { error, tenantId: data ?? undefined };
    },
    async rename({ tenantId, name }: { tenantId: string; name: string }): Promise<AccessResult> {
      const args = { [`target_${one()}`]: tenantId, [`${one()}_name`]: name };
      return result(change(`rename_${one()}`, args, [tenantId]));
    },
    async setMemberRole(values: { tenantId: string; userId: string; role: string }): Promise<AccessResult> {
      const args = { [`target_${one()}`]: values.tenantId, target_user: values.userId, new_role: values.role };
      return result(change(`set_${one()}_member_role`, args, [values.tenantId, values.userId]));
    },
    /** Removes someone, or lets the caller leave. A tenant always keeps an owner. */
    async removeMember({ tenantId, userId }: { tenantId: string; userId: string }): Promise<AccessResult> {
      const args = { [`target_${one()}`]: tenantId, target_user: userId };
      return result(change(`remove_${one()}_member`, args, [tenantId, userId]));
    },
    /** Invites an address for 7 days. Sends no email, and doesn't reveal whether the address has an account. */
    async invite(values: { tenantId: string; email: string; role: string }): Promise<AccessResult> {
      const args = { [`target_${one()}`]: values.tenantId, invitee_email: values.email, new_role: values.role };
      return result(change(`invite_to_${one()}`, args, [values.tenantId]));
    },
    async cancelInvitation({ invitationId }: { invitationId: string }): Promise<AccessResult> {
      return result(change(`cancel_${one()}_invitation`, { invitation: invitationId }, [invitationId]));
    },
    /** Joins the tenant. Works once, for the invited address only, after it is confirmed. */
    async acceptInvitation(values: { invitationId: string }): Promise<AccessResult & { tenantId?: string }> {
      const args = { invitation: values.invitationId };
      const { error, data } = await change(`accept_${one()}_invitation`, args, [values.invitationId]);
      return { error, tenantId: data ?? undefined };
    },
    async declineInvitation({ invitationId }: { invitationId: string }): Promise<AccessResult> {
      return result(change(`decline_${one()}_invitation`, { invitation: invitationId }, [invitationId]));
    },
  };

  /* ------------------------------------------------------------------------------------------------
   * Auth helpers. Call them from your own server actions ("use server") and map `error` to your messages.
   * ----------------------------------------------------------------------------------------------*/

  /** This site's origin for links in emails: `siteUrl`, else the request's own host. */
  async function siteOrigin(): Promise<string> {
    const configured = config.siteUrl;
    if (configured) return configured.replace(/\/$/, "");
    const h = await headers();
    const origin = h.get("origin");
    if (origin) return origin;
    const host = h.get("x-forwarded-host") ?? h.get("host");
    const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
    return `${proto}://${host}`;
  }

  /** Where email links land: the callback route, then `next`. */
  async function callbackUrl(next: string) {
    return `${await siteOrigin()}${paths.callbackPath}?next=${encodeURIComponent(next)}`;
  }

  async function signInWithPassword(credentials: { email: string; password: string }): Promise<AuthResult> {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(credentials);
    return { error: toAuthErrorCode(error) };
  }

  /**
   * Creates an account. With email confirmation on (the Supabase default), `needsConfirmation` is true and
   * Supabase emails a link that signs the user in and goes to `redirectTo` (default "/dashboard").
   * For an email that already has an account, Supabase reports success without sending a new account, so
   * nobody can find out which emails are registered.
   */
  async function signUp(
    credentials: { email: string; password: string; data?: Record<string, unknown> },
    { redirectTo = paths.homePath }: { redirectTo?: string } = {},
  ): Promise<AuthResult & { needsConfirmation: boolean }> {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email: credentials.email,
      password: credentials.password,
      options: { data: credentials.data, emailRedirectTo: await callbackUrl(redirectTo) },
    });
    // The link was sent moments ago. Registered emails never get this error, so showing it would reveal which are.
    if (isResendCooldown(error)) return { needsConfirmation: true };
    return { error: toAuthErrorCode(error), needsConfirmation: !error && !data.session };
  }

  /**
   * Signs out this device, even when Supabase can't be reached. Pass `{ scope: "global" }` to sign out everywhere;
   * that needs Supabase, so check `error`.
   */
  async function signOut({ scope = "local" }: { scope?: "local" | "global" | "others" } = {}): Promise<AuthResult> {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut({ scope });
    return { error: toAuthErrorCode(error) };
  }

  /**
   * Emails a password-reset link. It signs the user in and opens `redirectTo` (default "/reset-password"),
   * where `updatePassword` sets the new password. Succeeds for unknown emails too, so nobody can probe accounts;
   * failures that only happen for registered emails (resend limit, mail server errors) are logged, not returned.
   */
  async function sendPasswordReset(
    email: string,
    { redirectTo = "/reset-password" }: { redirectTo?: string } = {},
  ): Promise<AuthResult> {
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: await callbackUrl(redirectTo),
    });
    if (error && !failsForEveryEmail(error)) {
      console.error(`[@foundry-kit/supabase] Password reset email not sent: ${error.code ?? error.status}`);
      return {};
    }
    return { error: toAuthErrorCode(error) };
  }

  /** Sets a new password for the signed-in user (e.g. on the page the reset link opens). */
  async function updatePassword(password: string): Promise<AuthResult> {
    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({ password });
    return { error: toAuthErrorCode(error) };
  }

  /**
   * Starts sign-in with an OAuth provider ("google"…) and redirects to it. After consent the provider returns
   * to your callback route, which signs the user in and opens `redirectTo` (default "/dashboard").
   * Returns only on failure.
   */
  async function signInWithOAuth(
    provider: Provider,
    { redirectTo = paths.homePath }: { redirectTo?: string } = {},
  ): Promise<AuthResult> {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: await callbackUrl(redirectTo) },
    });
    if (error || !data.url) return { error: toAuthErrorCode(error) ?? "unknown" };
    redirect(data.url);
  }

  /* ------------------------------------------------------------------------------------------------
   * Callback route for email links (confirm, reset) and OAuth.
   * ----------------------------------------------------------------------------------------------*/

  /**
   * Route handler for `app/auth/callback/route.ts`:
   *
   * ```ts
   * export const GET = authCallback();
   * ```
   *
   * Handles OAuth and email-link codes (`?code=`) and email templates that send `?token_hash=&type=`,
   * then redirects to the link's `next` path (same-site paths only). With `confirmPath` in the config, token_hash
   * links go to that page first and are verified by `actions.confirmLink`.
   */
  function authCallback({ fallback = paths.homePath, errorPath = paths.loginPath }: AuthCallbackOptions = {}) {
    return async function GET(request: NextRequest) {
      const { searchParams } = request.nextUrl;
      const origin = requestOrigin(request);
      const next = safePath(nextFromRedirectTo(searchParams.get("redirect_to")) ?? searchParams.get("next"), fallback);
      const code = searchParams.get("code");
      const tokenHash = searchParams.get("token_hash");
      const type = emailOtpType(searchParams.get("type"));

      if (!code && tokenHash && type && paths.confirmPath) {
        const confirm = new URL(paths.confirmPath, origin);
        confirm.search = new URLSearchParams({ token_hash: tokenHash, type, next }).toString();
        return NextResponse.redirect(confirm);
      }

      let error: AuthErrorCode | undefined = "link_invalid";
      if (code || (tokenHash && type)) {
        const supabase = await createClient();
        const result = code
          ? await supabase.auth.exchangeCodeForSession(code)
          : await supabase.auth.verifyOtp({ type: type!, token_hash: tokenHash! });
        error = toAuthErrorCode(result.error);
      }

      if (!error) return NextResponse.redirect(`${origin}${next}`);
      const failure = new URL(safePath(errorPath, "/login"), origin);
      failure.searchParams.set("error", error);
      return NextResponse.redirect(failure);
    };
  }

  /* ----------------------------------------------------------------------------------------------
   * Ready-made actions for the auth forms in @foundry-kit/supabase/ui. Wrap each in your own "use server"
   * function. They check values again (browser checks can be bypassed), and redirect on success.
   * --------------------------------------------------------------------------------------------*/

  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const badEmail = (email: unknown) => typeof email !== "string" || !EMAIL.test(email.trim());
  const shortPassword = (password: unknown) =>
    typeof password !== "string" || password.length < paths.passwordMinLength;

  const actions = {
    /** Email and password sign-in, then `next` (same-site only) or homePath. */
    async signIn(values: { email: string; password: string }, next?: string): Promise<AuthFormResult> {
      if (badEmail(values.email)) return { fieldErrors: { email: true } };
      // No length rule here: it applies to new passwords, not existing accounts.
      if (!values.password) return { error: "invalid_credentials" };
      const { error } = await signInWithPassword({ email: values.email.trim(), password: values.password });
      if (error) return { error };
      redirect(safePath(next, paths.homePath));
    },
    /** Creates the account; `needsConfirmation` while Supabase emails a link that opens `next` (same-site) or homePath. */
    async signUp(values: { email: string; password: string }, next?: string): Promise<AuthFormResult> {
      const redirectTo = safePath(next, paths.homePath);
      const fieldErrors: AuthFormResult["fieldErrors"] = {};
      if (badEmail(values.email)) fieldErrors.email = true;
      if (shortPassword(values.password)) fieldErrors.password = true;
      if (fieldErrors.email || fieldErrors.password) return { fieldErrors };
      const { error, needsConfirmation } = await signUp(
        { email: values.email.trim(), password: values.password },
        { redirectTo },
      );
      if (error) return { error };
      // With email confirmation off, the new user is already signed in.
      if (!needsConfirmation) redirect(redirectTo);
      return { needsConfirmation: true };
    },
    /** Emails a reset link that opens resetPasswordPath signed in. */
    async forgotPassword(values: { email: string }): Promise<AuthFormResult> {
      if (badEmail(values.email)) return { fieldErrors: { email: true } };
      const { error } = await sendPasswordReset(values.email.trim(), { redirectTo: paths.resetPasswordPath });
      return { error };
    },
    /** Verifies an email link's token when the person presses the button on `confirmPath`, then `next` or homePath. */
    async confirmLink(values: { tokenHash: string; type: string }, next?: string): Promise<AuthFormResult> {
      const type = emailOtpType(values.type);
      if (!type || typeof values.tokenHash !== "string" || !values.tokenHash) return { error: "link_invalid" };
      const supabase = await createClient();
      const { error } = await supabase.auth.verifyOtp({ type, token_hash: values.tokenHash });
      if (error) return { error: toAuthErrorCode(error) };
      redirect(safePath(next, paths.homePath));
    },
    /** Sets the new password for the user the reset link signed in, then homePath. */
    async resetPassword(values: { password: string }): Promise<AuthFormResult> {
      if (shortPassword(values.password)) return { fieldErrors: { password: true } };
      // Without a session (expired or reused link) there is nobody to update.
      if (!(await getUser())) return { error: "link_invalid" };
      const { error } = await updatePassword(values.password);
      if (error) return { error };
      redirect(paths.homePath);
    },
    /** Redirects to Google; returns only on failure. */
    async signInWithGoogle(next?: string): Promise<AuthFormResult> {
      return signInWithOAuth("google", { redirectTo: safePath(next, paths.homePath) });
    },
    /** Signs out this device, then loginPath. */
    async signOut(): Promise<void> {
      await signOut();
      redirect(paths.loginPath);
    },
  };

  return {
    createClient,
    getUser,
    requireUser,
    getAccess,
    hasPermission,
    requirePermission,
    setUserRole,
    roles,
    getCurrentTenant,
    setCurrentTenant,
    hasTenantPermission,
    requireTenantPermission,
    tenants,
    signInWithPassword,
    signUp,
    signOut,
    sendPasswordReset,
    updatePassword,
    signInWithOAuth,
    authCallback,
    actions,
  };
}

/** One of the user's tenants, and what they may do there. */
export type TenantAccess<TenantPermission extends string = string> = {
  id: string;
  name: string;
  role: string;
  permissions: TenantPermission[];
};

/** The signed-in user and what they may do. */
export type UserAccess<Permission extends string = string, TenantPermission extends string = string> = {
  user: User;
  /** Built-in role names, or the keys of roles created in the app. */
  roles: string[];
  permissions: Permission[];
  /** Empty for apps without tenants. Oldest membership first. */
  tenants: TenantAccess<TenantPermission>[];
  /** The database couldn't answer, so this looks like no access at all. Don't read it as "has no tenant". */
  failed: boolean;
};

/** Thrown by `requirePermission` and `requireTenantPermission`. */
export class AccessDeniedError extends Error {
  constructor(readonly permission: string) {
    super(`Missing permission "${permission}".`);
    this.name = "AccessDeniedError";
  }
}

/** Which roles: of one tenant, of every tenant (`scope: "tenant"`), or of the whole app. */
type RoleTarget = { tenantId: string; scope?: undefined } | { tenantId?: undefined; scope: "main" | "tenant" };

const TENANT_COOKIE = "tenant";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const isUuid = (value: unknown) => typeof value === "string" && UUID.test(value);

function toAccessErrorCode(error: { code: string; message: string } | null): AccessErrorCode | undefined {
  if (!error) return undefined;
  const known = ACCESS_ERROR_CODES.find((code) => code === error.message);
  if (known) return known;
  // The API refuses callers who aren't signed in before the function runs.
  if (error.code === "42501") return "not_allowed";
  // The role was deleted at the same moment.
  if (error.code === "23503") return "not_found";
  console.error(`[@foundry-kit/supabase] Could not change access: ${error.code} ${error.message}`);
  return "unknown";
}

const EMAIL_OTP_TYPES: readonly string[] = ["email", "signup", "recovery", "magiclink", "email_change", "invite"];

const emailOtpType = (type: unknown) =>
  typeof type === "string" && EMAIL_OTP_TYPES.includes(type) ? (type as EmailOtpType) : null;

/** The `next` inside the callback URL an email was requested with (`{{ .RedirectTo }}`), if it has one. */
function nextFromRedirectTo(redirectTo: string | null): string | null {
  if (!redirectTo || !URL.canParse(redirectTo)) return null;
  return new URL(redirectTo).searchParams.get("next");
}

/** "You can only request this after N seconds": Supabase uses the same code for this and the project's hourly limit. */
const isResendCooldown = (error: AuthError | null) =>
  error?.code === "over_email_send_rate_limit" && /only request this after/i.test(error.message);

/** Errors Supabase raises before it looks up the email, or without answering at all: safe to show. */
const failsForEveryEmail = (error: AuthError) =>
  !error.status || ["over_request_rate_limit", "captcha_failed", "validation_failed"].includes(error.code ?? "");

/** The public origin, also behind a proxy that sets x-forwarded-host (e.g. Vercel). */
function requestOrigin(request: NextRequest) {
  const forwardedHost = request.headers.get("x-forwarded-host");
  if (forwardedHost) return `${request.headers.get("x-forwarded-proto") ?? "https"}://${forwardedHost}`;
  return request.nextUrl.origin;
}

export { toAuthErrorCode, type AuthErrorCode, type AuthFormResult, type AuthResult } from "./auth-errors";
export type { AccessErrorCode, AccessResult } from "./access";
export type { SupabaseConfig } from "./config";
