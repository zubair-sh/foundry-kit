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
  confirmPath: "/confirm", // recommended: email links wait for a button press there (see "Callback route")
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
  requireUser, // user, or redirect to loginPath: call it in every protected page and action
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
await signOut(); // this device; { scope: "global" } signs out everywhere
```

Sign-up and password reset report success for emails without an account (or with one), so nobody can find out which emails are registered. Reset failures that only happen for registered emails (the resend limit, mail server errors) are logged on the server instead of returned.

## Ready-made actions and forms

`createServerAuth(config).actions` has `signIn`, `signUp`, `forgotPassword`, `resetPassword`, `confirmLink`, `signInWithGoogle` and `signOut`: they check values again on the server, call Supabase, and redirect on success (same-site `next` only). Wrap them in your own server actions:

```ts
"use server";
import { actions } from "@/lib/supabase";

export const signInAction = async (values: { email: string; password: string }, next?: string) =>
  actions.signIn(values, next);
export const signUpAction = async (values: { email: string; password: string }, next?: string) =>
  actions.signUp(values, next);
// … forgotPassword, resetPassword, signInWithGoogle, signOut
```

The forms in `@foundry-kit/supabase/ui` (needs `@foundry-kit/ui` and `react-hook-form`) take those actions; every word comes from `labels` (English by default):

```tsx
import { SignInForm } from "@foundry-kit/supabase/ui";

<Suspense>
  {/* reads ?next= and ?error= */}
  <SignInForm action={signInAction} googleAction={googleAction} labels={myLabels} />
</Suspense>;
// SignUpForm (takes `next`), ConfirmLinkForm, ForgotPasswordForm, ResetPasswordForm, GoogleSignInButton
```

Let Tailwind see their classes: `@source "../../node_modules/@foundry-kit/supabase/dist";` next to the ui one.

Config options for these: `resetPasswordPath` (default "/reset-password") and `passwordMinLength` (default 8; pass the same to `SignUpForm` / `ResetPasswordForm`).

## Users, roles and permissions

List the app's roles and permissions once. Names become types, so a typo fails the typecheck:

```ts
// src/config/access.ts
import { defineAccess } from "@foundry-kit/supabase/access";

export const access = defineAccess({
  main: {
    permissions: ["users.read", "users.manage", "roles.manage"], // built in to the rules below; add your own
    roles: { user: [], admin: "*" }, // "*" is every permission
    defaultRole: "user", // for new accounts
  },
  // Optional: what people share and have separate roles in. Here stores; in another app teams or clinics.
  tenant: {
    name: "store", // names the tables and functions, so it can't change later; `plural` if it isn't name + "s"
    permissions: ["orders.read", "members.read", "members.manage", "roles.manage", "store.manage"],
    roles: { owner: "*", staff: ["orders.read"] },
    creatorRole: "owner", // for whoever creates one
  },
});
```

Write the migrations from a Node script, and run it again whenever the config changes:

```ts
// scripts/access.mts
import { writeAccessMigrations } from "@foundry-kit/supabase/migrations";

const check = process.argv.includes("--check"); // for CI
const files = writeAccessMigrations(access, { check });
if (check && files.length) process.exit(1);
```

The first run writes the tables (`users`, `roles`, `permissions`, `role_permissions`, `user_roles`, and with `tenant` also, here, `stores`, `store_members` and `store_invitations`), then a small roles migration follows each config change. Files already written are never touched. New and existing accounts get a `users` row and the default role.

The first admin has to be set by hand, in the SQL editor:

```sql
update public.user_roles set role = 'admin'
where user_id = (select id from public.users where email = 'you@example.com');
```

After that, `setUserRole` changes roles. It needs `users.manage`, nobody can give or take away permissions they don't have, and the last person with `users.manage` can't lose it. Before removing a role from the config, give everyone who has it another one, or the migration fails.

### Roles created in the app

The roles in the config are built in: the app can't change them. People can create more, from the permissions in the config. Who may do that is a permission too, `roles.manage`, and it exists on both levels:

```ts
const packer = { name: "Packer", permissions: ["orders.read"] };
await roles.save({ tenantId, ...packer }); // for one store: needs roles.manage in it
await roles.save({ scope: "tenant", ...packer }); // for every store: needs the main roles.manage
await roles.save({ scope: "main", name: "Support", permissions: ["users.read"] }); // needs the main roles.manage
```

Add `key` to change a role; everyone who has it is affected at once. `roles.delete({ tenantId, key })` answers `role_in_use` while someone has it. Leave `roles.manage` out of a level's permissions if nobody should create roles there.

- Main roles and permissions can be read only with the main `users.read` or `roles.manage`. Nothing a tenant's owner can do reaches them.
- A tenant's own roles are visible and usable only there.
- `users.manage`, `roles.manage` and `<tenant name>.manage` can't be put in a created role, nor can anything listed under `reserved: [...]` in the config. Nobody can put in permissions they don't have.
- Roles migrations leave created roles alone, except for permissions you removed or reserved.
- `name` is null for built-in roles: translate their `key` instead. The `role_counts` function tells people with the main `roles.manage` how many people have each role.

### Tenants

Helpers have neutral names; rename them where you export them (`getCurrentTenant: getCurrentStore`).

```ts
const store = await getCurrentTenant(); // { id, name, role, permissions } or null: the one picked with setCurrentTenant(id), else the first
await requireTenantPermission(storeId, "orders.read"); // server actions: take the id from the form, not from the current one

await tenants.create({ name }); // the caller becomes its owner
await tenants.invite({ tenantId, email, role }); // for 7 days; sends no email
await tenants.acceptInvitation({ invitationId }); // only for the invited, confirmed address
```

Also `tenants.rename`, `setMemberRole`, `removeMember` (yourself: leave), `cancelInvitation` and `declineInvitation`. Each returns `{ error }` with a short code from `AccessErrorCode`. The database checks every one: nobody gives or takes away permissions they don't have, and a tenant always keeps an owner. Main roles give no access to tenants.

For lists, call the `store_member_list(target_store)` and `my_store_invitations()` functions, and read `store_invitations` (needs `members.manage`).

Protect every table that belongs to a store like this:

```sql
create policy "orders: read" on public.orders
  for select to authenticated using (store_id in (select private.store_ids_with('orders.read')));
```

### In the app

```ts
// src/lib/supabase.ts
export const { getAccess, hasPermission, requirePermission, setUserRole, … } = createServerAuth(supabaseConfig, access);

await requirePermission("users.manage"); // server actions: signed out → sign-in, not allowed → throws AccessDeniedError
if (await hasPermission("users.read")) … // pages and layouts
```

Protect your own tables with the same permissions. The database then refuses even when a page or action forgets to check:

```sql
create policy "invoices: read" on public.invoices
  for select to authenticated using ((select private.has_permission('invoices.read')));
```

### Adding columns to `users`

Use a normal migration in your app:

```sql
alter table public.users add column phone text;
grant update (phone) on public.users to authenticated; -- only if people may edit their own
```

Without the `grant`, people can read the column on their own row but not change it. Everyone with `users.read` can read it too, so keep secrets in a separate table.

To fill a column at sign-up, pass the value as `data` to `signUp` and copy it with your own trigger:

```sql
create function private.fill_phone() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.phone = (select left(raw_user_meta_data ->> 'phone', 30) from auth.users where id = new.id);
  return new;
end;
$$;
create trigger fill_phone before insert on public.users for each row execute function private.fill_phone();
```

Sign-up values come from the user, so never base access on them.

## Auth emails

`@foundry-kit/supabase/emails` builds branded HTML for every auth email from your text, with links to your callback route:

```ts
// scripts/emails.mts
import {
  buildEmailTemplates,
  projectRefFromUrl,
  pushEmailTemplates,
  withCustomHtml,
  writeEmailTemplates,
} from "@foundry-kit/supabase/emails";

const templates = withCustomHtml(
  buildEmailTemplates({ brand: { name: "Acme", primary: "#00866e" }, texts: en.emails }),
);
writeEmailTemplates(templates, { config: { projectId: "acme" } }); // supabase/templates/*.html + config.toml (an existing one keeps your other settings)
if (process.argv.includes("--push"))
  await pushEmailTemplates(templates, {
    accessToken: process.env.SUPABASE_ACCESS_TOKEN!,
    projectRef: projectRefFromUrl(process.env.NEXT_PUBLIC_SUPABASE_URL!),
  });
```

Hand-written `emails/<name>.html` files replace the generated ones. Free-plan projects created on or after 3 June 2026 need custom SMTP before templates can be changed.

## 4. Callback route

```ts
// src/app/auth/callback/route.ts
import { authCallback } from "@/lib/supabase";

export const GET = authCallback(); // confirmation, password-reset and Google links land here
```

Add `<site>/auth/callback**` to **Authentication → URL Configuration → Redirect URLs** in Supabase; the `**` matters, because links carry `?next=…`.

Mail scanners open links before people do, which uses up their one-time token. Set `confirmPath` in the config and email links go to that page, where a button verifies them:

```tsx
// src/app/confirm/page.tsx; confirmLinkAction wraps actions.confirmLink(values, next)
<Suspense>
  <ConfirmLinkForm action={confirmLinkAction} labels={myLabels} />
</Suspense>
```

Invalid or expired links go to `loginPath?error=link_invalid`.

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

The proxy also refreshes expired sessions on every request. It is a first check, not the only one: also call `requireUser()` in each protected page and server action.
