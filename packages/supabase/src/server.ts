// @foundry-kit/supabase/server: Supabase in Server Components, server actions and route handlers (Next.js).
import { createServerClient } from "@supabase/ssr";
import type { EmailOtpType, Provider, User } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection, NextResponse, type NextRequest } from "next/server";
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
 */
export function createServerAuth(config: SupabaseConfig) {
  const paths = resolved(config);

  /** Supabase client bound to this request's cookies. Create one per request; don't share it. */
  async function createClient() {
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
    });
  }

  /** The signed-in user (checked with Supabase), or null. */
  async function getUser(): Promise<User | null> {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return data.user;
  }

  /** The signed-in user; otherwise redirects to `loginPath` (default "/login"). Use at the top of protected pages. */
  async function requireUser(loginPath = paths.loginPath): Promise<User> {
    const user = await getUser();
    if (!user) redirect(loginPath);
    return user;
  }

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
    return { error: toAuthErrorCode(error), needsConfirmation: !error && !data.session };
  }

  async function signOut(): Promise<AuthResult> {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();
    return { error: toAuthErrorCode(error) };
  }

  /**
   * Emails a password-reset link. It signs the user in and opens `redirectTo` (default "/reset-password"),
   * where `updatePassword` sets the new password. Succeeds for unknown emails too, so nobody can probe accounts.
   */
  async function sendPasswordReset(
    email: string,
    { redirectTo = "/reset-password" }: { redirectTo?: string } = {},
  ): Promise<AuthResult> {
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: await callbackUrl(redirectTo),
    });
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
   * then redirects to the link's `next` path (same-site paths only).
   */
  function authCallback({ fallback = paths.homePath, errorPath = paths.loginPath }: AuthCallbackOptions = {}) {
    return async function GET(request: NextRequest) {
      const { searchParams } = request.nextUrl;
      const origin = requestOrigin(request);
      const next = safePath(searchParams.get("next"), fallback);
      const code = searchParams.get("code");
      const tokenHash = searchParams.get("token_hash");
      const type = searchParams.get("type") as EmailOtpType | null;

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
    /** Creates the account; `needsConfirmation` while Supabase emails a confirmation link. */
    async signUp(values: { email: string; password: string }): Promise<AuthFormResult> {
      const fieldErrors: AuthFormResult["fieldErrors"] = {};
      if (badEmail(values.email)) fieldErrors.email = true;
      if (shortPassword(values.password)) fieldErrors.password = true;
      if (fieldErrors.email || fieldErrors.password) return { fieldErrors };
      const { error, needsConfirmation } = await signUp({ email: values.email.trim(), password: values.password });
      if (error) return { error };
      // With email confirmation off, the new user is already signed in.
      if (!needsConfirmation) redirect(paths.homePath);
      return { needsConfirmation: true };
    },
    /** Emails a reset link that opens resetPasswordPath signed in. */
    async forgotPassword(values: { email: string }): Promise<AuthFormResult> {
      if (badEmail(values.email)) return { fieldErrors: { email: true } };
      const { error } = await sendPasswordReset(values.email.trim(), { redirectTo: paths.resetPasswordPath });
      return { error };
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
    async signOut(): Promise<void> {
      await signOut();
      redirect(paths.loginPath);
    },
  };

  return {
    createClient,
    getUser,
    requireUser,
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

/** The public origin, also behind a proxy that sets x-forwarded-host (e.g. Vercel). */
function requestOrigin(request: NextRequest) {
  const forwardedHost = request.headers.get("x-forwarded-host");
  if (forwardedHost) return `${request.headers.get("x-forwarded-proto") ?? "https"}://${forwardedHost}`;
  return request.nextUrl.origin;
}

export { toAuthErrorCode, type AuthErrorCode, type AuthFormResult, type AuthResult } from "./auth-errors";
export type { SupabaseConfig } from "./config";
