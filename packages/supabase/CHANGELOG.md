# @foundry-kit/supabase

## 0.1.0

### Minor Changes

- 1775232: New package: Supabase auth for Next.js, configured once with `defineSupabaseConfig`. `SupabaseProvider` and `useSupabase` for client components; `createServerAuth(config)` for a request-bound server client, `getUser`, `requireUser`, sign-in, sign-up, sign-out, password reset, password update, Google sign-in and the email/OAuth callback route; `createAuthProxy(config)` refreshes the session and guards protected and sign-in pages. Auth helpers return short error codes for the app to translate.
