---
"@foundry-kit/supabase": minor
---

Users, roles and permissions.

- **Config:** the new `@foundry-kit/supabase/access` has `defineAccess`, which lists an app's roles and permissions once and turns their names into types.
- **Database:** the new `@foundry-kit/supabase/migrations` has `writeAccessMigrations`, which writes the `users`, `roles`, `permissions`, `role_permissions` and `user_roles` tables with row-level security, and a new migration whenever the config changes. Existing accounts are included. Add your own columns to `users` with a normal migration.
- **Server:** `createServerAuth(config, access)` adds `getAccess`, `hasPermission`, `requirePermission` and `setUserRole`.
- `createClient<Database>()` takes your generated database types.
