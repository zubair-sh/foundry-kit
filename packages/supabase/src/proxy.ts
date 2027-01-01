// @foundry-kit/supabase/proxy: refresh the session and guard routes in Next.js's proxy (middleware).
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { resolved, type SupabaseConfig } from "./config";

export type AuthProxyOptions = {
  /** Path prefixes that need a signed-in user (default: config.homePath, e.g. ["/dashboard"]). */
  protectedPaths?: string[];
  /** Sign-in pages; signed-in users are sent on to config.homePath (default ["/login", "/signup"]). */
  authPaths?: string[];
};

const matches = (pathname: string, prefixes: string[]) =>
  prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

/**
 * The proxy for `proxy.ts`: refreshes the Supabase session on every request and redirects between
 * protected pages and the sign-in pages.
 *
 * ```ts
 * // src/proxy.ts
 * import { createAuthProxy } from "@foundry-kit/supabase/proxy";
 * export const proxy = createAuthProxy(supabaseConfig, { protectedPaths: ["/dashboard"] });
 * export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"] };
 * ```
 */
export function createAuthProxy(config: SupabaseConfig, options: AuthProxyOptions = {}) {
  const { loginPath, homePath } = resolved(config);
  const protectedPaths = options.protectedPaths ?? [homePath];
  const authPaths = options.authPaths ?? ["/login", "/signup"];

  return async function proxy(request: NextRequest) {
    let response = NextResponse.next({ request });

    const supabase = createServerClient(config.url, config.key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers) {
          // Pass refreshed cookies to the page being rendered and back to the browser.
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
          for (const [header, value] of Object.entries(headers ?? {})) response.headers.set(header, value);
        },
      },
    });

    // Verifies the session (and refreshes it when expired). Run nothing between creating the client and this.
    const { data } = await supabase.auth.getClaims();
    const signedIn = Boolean(data?.claims);
    const { pathname, search } = request.nextUrl;

    const redirectTo = (path: string, params: Record<string, string | null> = {}) => {
      const target = request.nextUrl.clone();
      target.pathname = path;
      target.search = "";
      for (const [name, value] of Object.entries(params)) if (value) target.searchParams.set(name, value);
      const redirect = NextResponse.redirect(target);
      // Keep any refreshed session cookies.
      for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
      return redirect;
    };

    if (!signedIn && matches(pathname, protectedPaths)) return redirectTo(loginPath, { next: pathname + search });
    if (signedIn && matches(pathname, authPaths)) {
      // getClaims can accept a session that was revoked until its token expires, while requireUser asks Supabase and
      // sends the user here. Ask Supabase too, or the two would redirect to each other forever.
      const { data: current } = await supabase.auth.getUser();
      // Keep ?error= (e.g. an expired email link), so the page can show it.
      if (current.user) return redirectTo(homePath, { error: request.nextUrl.searchParams.get("error") });
    }
    return response;
  };
}

export type { SupabaseConfig } from "./config";
