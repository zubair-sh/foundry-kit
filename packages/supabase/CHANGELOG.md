# @foundry-kit/supabase

## 0.2.1

### Patch Changes

- b48af1e: Ship the type declarations for `@foundry-kit/supabase/emails`: the build cleared `dist/` while the other entries were still being written, so `emails.d.ts` was missing from 0.2.0.

## 0.2.0

### Minor Changes

- d1ad477: Auth flows in the kit:
  
  - **Actions:** `createServerAuth(config).actions` provides `signIn`, `signUp`, `forgotPassword`, `resetPassword`, `signInWithGoogle` and `signOut`, with server-side checks, same-site redirects and `passwordMinLength` / `resetPasswordPath` in the config.
  - **Forms:** the new `@foundry-kit/supabase/ui` provides `SignInForm`, `SignUpForm`, `ForgotPasswordForm`, `ResetPasswordForm` and `GoogleSignInButton`, built on `@foundry-kit/ui`, with all text in `labels`.
  - **Emails:** the new `@foundry-kit/supabase/emails` builds branded auth email templates, applies hand-written HTML overrides, writes them with `config.toml` for local Supabase, and uploads them with the Management API.
  - **Exports:** `safePath` is exported.

### Patch Changes

- Updated dependencies [bf1646a]
- Updated dependencies [0617cda]
  - @foundry-kit/ui@0.8.0
  - @foundry-kit/utils@0.3.0

## 0.1.1

### Patch Changes

- b5b087d: The server client now waits for the request (`connection()`) before reading cookies, so `getUser`, `requireUser` and the auth helpers work in apps with Cache Components and partial prefetching instead of failing with "encountered the unstable value Date.now() while prerendering".

## 0.1.0

### Minor Changes

- 1775232: New package: Supabase auth for Next.js, configured once with `defineSupabaseConfig`. `SupabaseProvider` and `useSupabase` for client components; `createServerAuth(config)` for a request-bound server client, `getUser`, `requireUser`, sign-in, sign-up, sign-out, password reset, password update, Google sign-in and the email/OAuth callback route; `createAuthProxy(config)` refreshes the session and guards protected and sign-in pages. Auth helpers return short error codes for the app to translate.
