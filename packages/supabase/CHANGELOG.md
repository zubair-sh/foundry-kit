# @foundry-kit/supabase

## 0.5.0

### Minor Changes

- def696c: Tenants (stores, teams, clinics: you name them), and roles created in the app.
  
  - `defineAccess` takes an optional `tenant` section (`name`, permissions, roles, `creatorRole`) and `reserved` permissions. Its tables and functions carry the name you choose. Apps without it get no tenant tables.
  - New from `createServerAuth`: `getCurrentTenant`, `setCurrentTenant`, `hasTenantPermission`, `requireTenantPermission`, `tenants` (create, rename, members, invitations) and `roles` (save, delete). `getAccess` also returns `tenants`, and `failed` when the database couldn't answer.
  - Main roles and permissions can now be read only with `users.read` or `roles.manage`; before, any signed-in user could.
  - **Before upgrading the app:** run your migration script and apply the new files, which keep existing accounts and roles. Roles migrations now leave roles created in the app alone.
  - **Types:** a user's role can now be a created one, so `setUserRole` takes any string, and `AccessErrorCode` has more codes.

## 0.4.0

### Minor Changes

- 6392fa3: Users, roles and permissions.
  
  - **Config:** the new `@foundry-kit/supabase/access` has `defineAccess`, which lists an app's roles and permissions once and turns their names into types.
  - **Database:** the new `@foundry-kit/supabase/migrations` has `writeAccessMigrations`, which writes the `users`, `roles`, `permissions`, `role_permissions` and `user_roles` tables with row-level security, and a new migration whenever the config changes. Existing accounts are included. Add your own columns to `users` with a normal migration.
  - **Server:** `createServerAuth(config, access)` adds `getAccess`, `hasPermission`, `requirePermission` and `setUserRole`.
  - `createClient<Database>()` takes your generated database types.

## 0.3.0

### Minor Changes

- 04105d5: Security and reliability fixes for the auth flows.
  
  - **Security:** `safePath` no longer accepts paths that browsers read as another site (a tab or newline between slashes), which let `/login?next=…` redirect elsewhere after sign-in.
  - **Security:** password reset and sign-up no longer reveal registered emails through the resend limit. Reset failures that only happen for registered emails are logged on the server.
  - **Email links:** with the new `confirmPath` config, links open a page with the new `ConfirmLinkForm` and are verified by `actions.confirmLink`, so mail scanners can't use them up.
  - **Sign-up keeps `next`:** `SignUpForm` and `actions.signUp` take it, and the confirmation and magic-link emails carry it. Rebuild and upload your email templates.
  - **Proxy:** signed-in users on sign-in pages are checked with Supabase, which ends a redirect loop with `requireUser` after a session is revoked. `?error=` is kept when they are sent to `homePath`.
  - **Changed:** `signOut` signs out this device by default and works when Supabase is down. Pass `{ scope: "global" }` for the old behavior.
  - **Changed:** `AuthLabels` has two new keys, `confirmLink` and `confirmingLink`.
  - `writeEmailTemplates` keeps your other settings in an existing `config.toml`, and sets `minimum_password_length` in a new one.
  - `getUser` asks Supabase once per render.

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
