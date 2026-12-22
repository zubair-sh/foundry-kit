/** Everything the package needs, defined once by the app and passed to the provider, server helpers and proxy. */
export type SupabaseConfig = {
  /** Project URL, e.g. process.env.NEXT_PUBLIC_SUPABASE_URL. */
  url: string;
  /** Publishable (or anon) key. Never the secret/service-role key: it reaches the browser. */
  key: string;
  /** Public origin for links in emails, e.g. "https://app.example.com". Defaults to the request's host. */
  siteUrl?: string;
  /** Sign-in page (default "/login"). */
  loginPath?: string;
  /** Where signed-in users land (default "/dashboard"). */
  homePath?: string;
  /** Route that runs `authCallback` (default "/auth/callback"). */
  callbackPath?: string;
  /** Page the password-reset email opens (default "/reset-password"). */
  resetPasswordPath?: string;
  /** Minimum length for new passwords (default 8). Match it in Supabase → Authentication → Policies. */
  passwordMinLength?: number;
};

/** Typed config for `<SupabaseProvider>`, `createServerAuth` and `createAuthProxy`. Fails early if url or key is empty. */
export function defineSupabaseConfig<const T extends SupabaseConfig>(config: T): T {
  if (!config.url || !config.key) {
    throw new Error("@foundry-kit/supabase: `url` and `key` are required (check your environment variables).");
  }
  return config;
}

export const resolved = (config: SupabaseConfig) => ({
  loginPath: config.loginPath ?? "/login",
  homePath: config.homePath ?? "/dashboard",
  callbackPath: config.callbackPath ?? "/auth/callback",
  resetPasswordPath: config.resetPasswordPath ?? "/reset-password",
  passwordMinLength: config.passwordMinLength ?? 8,
});

/** Only same-site paths ("/dashboard"), never "//evil.com" or "https://…", so links can't redirect elsewhere. */
export function safePath(path: string | null | undefined, fallback: string): string {
  return path && path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\") ? path : fallback;
}
