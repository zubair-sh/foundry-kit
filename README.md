# foundry-kit

Shared theme, React components, utilities and TypeScript config, published to npm under `@foundry-kit/*`.

| Package                                      | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`@foundry-kit/ui`](packages/ui)             | Design tokens (light/dark), ThemeProvider, ThemeToggle, Box, Stack, Grid, Card, Text, Link, Breadcrumb, Icon, Button, Page, Dashboard layout, Table, Accordion, Alert, Alert dialog, Banner, Toast, Dialog, Drawer, form controls (Input, Select, Checkbox, RadioGroup, Switch, FileInput, date/time, number, phone, password, Textarea) and Field; React Hook Form bindings with rule-based validation at `@foundry-kit/ui/form`; rich text editor (Tiptap) at `@foundry-kit/ui/editor`; data table (TanStack Table) at `@foundry-kit/ui/data-table` |
| [`@foundry-kit/supabase`](packages/supabase) | Supabase for Next.js: browser and server clients, session refresh and route protection in the proxy, email/password, password reset and Google sign-in helpers                                                                                                                                                                                                                                                                                                                                                                                        |
| [`@foundry-kit/utils`](packages/utils)       | `cn`, locale-aware money/number/date formatting, string helpers, `Result`                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| [`@foundry-kit/config`](packages/config)     | Strict tsconfig bases                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

## Develop

```bash
pnpm install
pnpm dev         # builds packages in watch mode and runs the playground on :3000
pnpm typecheck
pnpm build
```

The playground (`apps/playground`) is private and never published. Check every component there in light, dark and RTL before releasing.

## Release

1. Change a package, then run `pnpm changeset` and describe the change.
2. Commit the generated `.changeset/*.md` with your code and push to `main`.
3. The Release workflow opens a **Version Packages** pull request. Merge it to publish to npm.

Publishing needs an `NPM_TOKEN` repository secret: a granular npm token with read and write access to the `@foundry-kit` scope.

## Use in an app

```bash
pnpm add @foundry-kit/ui @foundry-kit/utils
```

```css
/* globals.css */
@import "tailwindcss";
@import "@foundry-kit/ui/styles.css";
@source "../../node_modules/@foundry-kit/ui/dist";

/* optional brand overrides */
:root {
  --primary: oklch(0.55 0.19 150);
}
```

Wrap the app in `<FoundryProvider>` (with `suppressHydrationWarning` on `<html>`).

Contributing and component rules (compound components, RTL, no hard-coded text): see [CONTRIBUTING.md](CONTRIBUTING.md).
