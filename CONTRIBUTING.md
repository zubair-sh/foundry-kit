# Contributing to foundry-kit

## Component rules

### 1. Compound components use a namespace

A component is **compound** when its parts share state through React context or only work inside their parent (Drawer, Sidebar, Dashboard). Compound components are exported as one namespace object, Radix-style, with an explicit `Root`:

```tsx
<Drawer.Root>
  <Drawer.Trigger asChild>…</Drawer.Trigger>
  <Drawer.Content side="end">
    <Drawer.Header>
      <Drawer.Title>…</Drawer.Title>
    </Drawer.Header>
  </Drawer.Content>
</Drawer.Root>
```

- Every part, including the root, is a property: `X.Root`, `X.Content`, `X.Title`… Never export the root as a bare `X` with parts attached (`X.Content` on a function).
- Part names are short and describe the role: `Root`, `Trigger`, `Content`, `Header`, `Body`, `Footer`, `Title`, `Description`, `Close`, `Item`.
- Shared state lives in a context in the component's folder (`context.ts`) and is created by `Root`. Parts throw a clear error when used outside it (`"useX must be used inside <X.Root>."`). Expose a public hook (`useDashboard`) only when apps need the state.

**Standalone components** (Button, Input, Box, Stack, Text…) stay single exports. Optional helpers that don't share state keep a `Parent + Part` name (`GridItem`, `HStack`).

### 2. Why namespaces are built in `src/index.ts`

The package has two entries:

| File                               | Directive          | Contains                                                                                                     |
| ---------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------ |
| `src/client.ts` → `dist/client.js` | `"use client"`     | Every part under a flat internal name (`DrawerRoot`, `DrawerContent`…)                                       |
| `src/index.ts` → `dist/index.js`   | none (server-safe) | The namespace objects (`Drawer = { Root: DrawerRoot, … }`) and re-exports of standalone components and types |

React only lets a Server Component use a client module's **top-level** exports; dotting into one (`Drawer.Content` where `Drawer` is a client function) is `undefined` on the server. Building the namespace as a plain object in the server-safe entry makes `Drawer.Content` work in Server and Client Components alike.

Adding a compound component:

1. Write the parts with flat names (`ToastRoot`, `ToastTitle`…) in their category folder.
2. Export them from `src/client.ts`.
3. In `src/index.ts`, import them from `./client` and add `export const Toast = { Root: ToastRoot, Title: ToastTitle, … }`. Export the public types too.
4. Never import from `./client` anywhere except `src/index.ts`.

### 3. Other rules

- **No hard-coded text.** Every visible or accessible string (labels, `aria-label`, close buttons) is a prop with an English default.
- **RTL-safe.** Use logical utilities (`ms-*`, `pe-*`, `start-*`, `text-start`, `border-s`); flip directional icons with `rtl:-scale-x-100`.
- **Theme tokens only.** No fixed colors; use `bg-primary`, `text-muted-foreground`, etc.
- **New theme token?** Add it to `styles.css` (`:root`, `.dark`, `@theme inline`) and to `ThemeColorName` in `theme/define-theme.ts`, so apps can set it with `defineTheme`.
- **`asChild`** on any part that renders an element an app may want to replace (links, buttons).
- **Literal class names.** Tailwind scans the compiled package, so every class must appear in full in the source. Build class maps instead of templates (`"md:gap-4"`, not `` `${bp}:gap-${n}` ``).
- **`data-slot`** on every part, for styling hooks and tests.

- **Form controls** accept `label`, `hint` and `error` and render through `withField`, so `<Input label="…" />` and `<Field label="…"><Input /></Field>` behave the same. Read ids and `aria-*` from `useFieldControl`; never ask callers to repeat an `id`.

- **Subpath entries** (`@foundry-kit/ui/form`, `@foundry-kit/ui/editor`) import the rest of the kit only from `../client`, so they share one copy of every component and React context with the main entry. Their own libraries (react-hook-form, Tiptap) are optional peer dependencies and must never be imported from the main entry.

## Source layout

```
packages/ui/src/
├─ layout/       box, stack, grid, card, dashboard/
├─ typography/   text
├─ navigation/   link, breadcrumb
├─ media/        icon
├─ forms/        button, field (+ context), input and typed inputs, select, checkbox, radio, switch, file
├─ form/         React Hook Form bindings and useForm validations (entry: src/form.ts → @foundry-kit/ui/form)
├─ editor/       rich text editor (entry: src/editor.ts → @foundry-kit/ui/editor)
├─ disclosure/   accordion
├─ feedback/     alert, banner, toast
├─ overlays/     dialog, drawer
├─ theme/        providers, theme toggle, styles.css
├─ lib/          responsive helpers, spacing tokens
├─ client.ts     "use client" entry (internal)
└─ index.ts      public, server-safe entry
```

## Workflow

- `make check` runs what CI runs: format check, lint, typecheck, test, build.
- Check new components in the playground in light, dark and RTL.
- Run `make changeset` for every change to a published package.
