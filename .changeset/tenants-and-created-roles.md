---
"@foundry-kit/supabase": minor
---

Tenants (stores, teams, clinics: you name them), and roles created in the app.

- `defineAccess` takes an optional `tenant` section (`name`, permissions, roles, `creatorRole`) and `reserved` permissions. Its tables and functions carry the name you choose. Apps without it get no tenant tables.
- New from `createServerAuth`: `getCurrentTenant`, `setCurrentTenant`, `hasTenantPermission`, `requireTenantPermission`, `tenants` (create, rename, members, invitations) and `roles` (save, delete). `getAccess` also returns `tenants`, and `failed` when the database couldn't answer.
- Main roles and permissions can now be read only with `users.read` or `roles.manage`; before, any signed-in user could.
- **Before upgrading the app:** run your migration script and apply the new files, which keep existing accounts and roles. Roles migrations now leave roles created in the app alone.
- **Types:** a user's role can now be a created one, so `setUserRole` takes any string, and `AccessErrorCode` has more codes.
