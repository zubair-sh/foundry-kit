---
"@foundry-kit/supabase": minor
---

Security and reliability fixes for the auth flows.

- **Security:** `safePath` no longer accepts paths that browsers read as another site (a tab or newline between slashes), which let `/login?next=…` redirect elsewhere after sign-in.
- **Security:** password reset and sign-up no longer reveal registered emails through the resend limit. Reset failures that only happen for registered emails are logged on the server.
- **Email links:** with the new `confirmPath` config, links open a page with the new `ConfirmLinkForm` and are verified by `actions.confirmLink`, so mail scanners can't use them up.
- **Sign-up keeps `next`:** `SignUpForm` and `actions.signUp` take it, and the confirmation and magic-link emails carry it. Rebuild and upload your email templates.
- **Proxy:** signed-in users on sign-in pages are checked with Supabase, which ends a redirect loop with `requireUser` after a session is revoked. `?error=` is kept when they are sent to `homePath`.
- **Changed:** `signOut` signs out this device by default and works when Supabase is down. Pass `{ scope: "global" }` for the old behavior.
- **Changed:** `AuthLabels` has two new keys, `confirmLink` and `confirmingLink`.
- `writeEmailTemplates` keeps your other settings in an existing `config.toml`, and sets `minimum_password_length` in a new one.
- `getUser` asks Supabase once per render.
