# @foundry-kit/supabase

Supabase auth for Next.js (App Router): a provider for client components, server helpers, session refresh and route protection in the proxy, and email and password, password reset and Google sign-in.

```bash
pnpm add @foundry-kit/supabase
```

## 1. Config, defined once

The package reads no environment variables; pass everything in one config.

```ts
// src/config/supabase.ts
import { defineSupabaseConfig } from "@foundry-kit/supabase";

export const supabaseConfig = defineSupabaseConfig({
  url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
  key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, // publishable/anon key, never the secret key
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL, // optional: origin for email links; defaults to the request's host
  loginPath: "/login", // defaults
  homePath: "/dashboard",
  callbackPath: "/auth/callback",
});
```

## 2. Client components: provider

```tsx
// app/layout.tsx
import { SupabaseProvider } from "@foundry-kit/supabase/client";

<SupabaseProvider config={supabaseConfig}>{children}</SupabaseProvider>;

// any client component
const supabase = useSupabase();
```

## 3. Server: helpers bound to the config

```ts
// src/lib/supabase.ts
import { createServerAuth } from "@foundry-kit/supabase/server";
import { supabaseConfig } from "@/config/supabase";

export const {
  createClient, // Supabase client for this request (Server Components, actions, route handlers)
  getUser, // user or null
  requireUser, // user, or redirect to loginPath
  signInWithPassword,
  signUp,
  signOut,
  sendPasswordReset,
  updatePassword,
  signInWithOAuth,
  authCallback,
} = createServerAuth(supabaseConfig);
```

Call the auth helpers from your own server actions. Each returns `{ error?: AuthErrorCode }`, a short code for your own (translated) message: `invalid_credentials`, `email_not_confirmed`, `email_exists`, `weak_password`, `same_password`, `rate_limited`, `link_invalid`, `signup_disabled`, `unknown`.

```ts
"use server";
import { redirect } from "next/navigation";
import { signInWithPassword } from "@/lib/supabase";

export async function login(values: { email: string; password: string }) {
  const { error } = await signInWithPassword(values);
  if (error) return { error };
  redirect("/dashboard");
}

await signUp({ email, password }); // → { needsConfirmation: true } while email confirmation is on
await sendPasswordReset(email); // the link opens /reset-password signed in
await updatePassword(newPassword); // on /reset-password
await signInWithOAuth("google"); // redirects to Google; enable the provider in Supabase first
await signOut();
```

Sign-up and password reset report success for emails without an account (or with one), so nobody can find out which emails are registered.

## 4. Callback route

```ts
// src/app/auth/callback/route.ts
import { authCallback } from "@/lib/supabase";

export const GET = authCallback(); // confirmation, password-reset and Google links land here
```

Add `<site>/auth/callback` to **Authentication → URL Configuration → Redirect URLs** in Supabase. Invalid or expired links go to `loginPath?error=link_invalid`.

## 5. Protect routes: proxy

```ts
// src/proxy.ts
import { createAuthProxy } from "@foundry-kit/supabase/proxy";
import { supabaseConfig } from "@/config/supabase";

export const proxy = createAuthProxy(supabaseConfig, {
  protectedPaths: ["/dashboard"], // signed-out users go to /login?next=<page>
  authPaths: ["/login", "/signup"], // signed-in users go to /dashboard
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
```

The proxy also refreshes expired sessions on every request.
