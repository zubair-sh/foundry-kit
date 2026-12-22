---
"@foundry-kit/supabase": minor
---

Auth flows in the kit:

- **Actions:** `createServerAuth(config).actions` provides `signIn`, `signUp`, `forgotPassword`, `resetPassword`, `signInWithGoogle` and `signOut`, with server-side checks, same-site redirects and `passwordMinLength` / `resetPasswordPath` in the config.
- **Forms:** the new `@foundry-kit/supabase/ui` provides `SignInForm`, `SignUpForm`, `ForgotPasswordForm`, `ResetPasswordForm` and `GoogleSignInButton`, built on `@foundry-kit/ui`, with all text in `labels`.
- **Emails:** the new `@foundry-kit/supabase/emails` builds branded auth email templates, applies hand-written HTML overrides, writes them with `config.toml` for local Supabase, and uploads them with the Management API.
- **Exports:** `safePath` is exported.
