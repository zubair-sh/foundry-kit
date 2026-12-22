# @foundry-kit/ui

## 0.8.0

### Minor Changes

- bf1646a: Add `Stat` (label, value, change with up/down trend and whether up is good, hint), `EmptyState` (icon, title, description, actions) and `Separator` (horizontal, vertical, or a line with a label such as "or"). Add `validate(values, validations, messages)`, which runs `useForm` rule lists without React for server actions; `englishMessages` and the validation types are now exported from the main entry too.

### Patch Changes

- Updated dependencies [0617cda]
  - @foundry-kit/utils@0.3.0

## 0.7.0

### Minor Changes

- 029f2cb: Add `Badge`: a short status label with Alert's tones (neutral, info, success, warning, destructive). A tone-colored dot and tint carry the tone while the text keeps the foreground color, so every tone stays readable. `dot={false}` for icons, `asChild` for links.

## 0.6.0

### Minor Changes

- 7943f72: Add tables. `Table.Root`, `Header`, `Body`, `Footer`, `Row`, `Head`, `Cell` and `Caption` style plain tables. The new `@foundry-kit/ui/data-table` subpath (optional peer `@tanstack/react-table`) adds `DataTable`: search, sortable columns, a Filters dialog with option filters and date-range filters (today, yesterday, this week, last week, this month… or a custom range), removable filter chips, and pagination. It works on all rows in the browser or, with `mode="server"`, on one page fetched per state. `parseTableState`, `tableStateToParams` and `resolveDateRange` keep that state in the URL and turn date filters into calendar ranges on the server.

## 0.5.0

### Minor Changes

- 485a1c2: Add `Page`: `Page.Root`, `Header` (sticky, bordered), `Main` (align center for sign-in pages), `Section` (tone, spacing, width), `Footer` and `Container` for full pages, plus `Page.Heading`, `Title`, `Description` and `Actions` for the heading at the top of any page.

## 0.4.0

### Minor Changes

- 3ef2966: Theme overrides from JS: `defineTheme({ colors, radius, font, …lightDarkOptions })` and `<FoundryProvider theme={theme}>`. List only what differs from the kit; each color takes one value or a `{ light, dark }` pair. The provider writes the CSS variables into `<head>`. `themeCss(theme)` returns the same CSS for use outside React. Existing `theme` options (defaultTheme, storageKey…) keep working.

## 0.3.0

### Minor Changes

- 479cc88: Form bindings and the rich text editor are now part of ui: import from `@foundry-kit/ui/form` and `@foundry-kit/ui/editor`. `react-hook-form` and the `@tiptap/*` packages are optional peer dependencies, needed only for those subpaths. `@foundry-kit/form` and `@foundry-kit/editor` are deprecated.

## 0.2.0

### Minor Changes

- ae93862: Add `Accordion` (`Root`, `Item`, `Trigger`, `Content`) on Radix Accordion: single or multiple open, animated height, rotating chevron, and `plain`, `contained` and `separated` variants.
- ae93862: Add `alertDialog` (SweetAlert-style): `alertDialog.success/error/warning/info(title)` and `alertDialog.confirm({...})` return a promise that resolves to `true` (confirmed) or `false` (cancelled). Large animated tone icon, destructive confirms, async `onConfirm` with a spinner and inline error, queued one at a time. Render `<AlertDialogHost />` once; translate default labels with its `labels` prop.
- ae93862: Add `Breadcrumb` (`Root`, `List`, `Item`, `Link`, `Page`, `Separator`, `Ellipsis`; RTL-aware chevrons, router-agnostic links) and `Card` (`Root`, `Header`, `Title`, `Description`, `Action`, `Content`, `Footer`; `asChild` for clickable cards).
- 3fa08bb: Add the dashboard layout: `Dashboard` (`Root`, `Inset`, `Header`, `Main`) and `Sidebar` (`Root`, `Header`, `Content`, `Footer`, `Group`, `Nav`, `NavItem`, `Trigger`), collapsible on desktop and a drawer on mobile. Router-agnostic via `asChild`; RTL-aware; all labels are props. Compound components are namespaces that work in Server and Client Components.
- 9c29000: Add FoundryProvider (theme + text direction in one provider) with useTextDirection, plus DirectionProvider and useDirection so Radix-based components follow the app's reading direction (LTR/RTL).
- 3fa08bb: Add `Drawer` (`Drawer.Root`, `Trigger`, `Content`, `Header`, `Body`, `Footer`, `Title`, `Description`, `Close`, `Overlay`): a panel that slides in from start, end, top or bottom, built on Radix Dialog. Start and end flip in RTL.
- ae93862: Add feedback and dialog components: `Alert` (`Root`, `Title`, `Description`, `Actions`; five tones with default icons), `Banner` (`Root`, `Content`, `Actions`, `Close`; dismissible, controlled or not), `Toaster` + `toast()` (sonner, themed, RTL-aware) and `Dialog` (`Root`, `Trigger`, `Content`, `Header`, `Body`, `Footer`, `Title`, `Description`, `Close`; four sizes, fixed header and footer with a scrolling body, `closeOnOutsideClick` and `closeOnEscape` options).
- 3fa08bb: Add layout and typography primitives: Box, Stack (plus HStack and VStack), Grid (plus GridItem) and Text. Spacing, direction, columns and spans accept responsive values such as `{ base: 1, md: 3 }`.
- 9c29000: Add `Link` (variants, underline styles, `external` with safe `rel`, router-agnostic via `asChild`) and `Icon` (theme sizes and tones, `flipRtl` for directional icons, decorative by default or labelled for screen readers).
- ae93862: Button: add `startIcon` and `endIcon` props (also with `asChild`), and `icon-sm` and `icon-lg` sizes for icon-only buttons alongside `icon`. Buttons with an icon get balanced padding.
- e08ee98: Form controls take `label`, `hint` and `error` directly (`<Input label="Full name" hint="…" />`) and wrap themselves in a `Field`; `Field` is still available for custom layouts. `Checkbox` and `Switch` accept `error`. `withField` is exported for building controls with the same shorthand.
- e08ee98: `<Field type="…">` renders the matching control (text, email, search, url, password, tel, number, date, time, datetime, textarea, select, radio, checkbox, switch, file); without `type` it still wraps custom children. `Select.Root`, `RadioGroup.Root` and `Checkbox` accept `options` (`{ value, label, description?, disabled? }[]`); `Checkbox` with `options` is a group whose value is a `string[]` (also exported as `CheckboxGroup`).
- e08ee98: Add form fields: `NumberInput` (stepper), `PasswordInput` (show/hide), `PhoneInput` (country code, LTR), `DateInput`, `TimeInput`, `DateTimeInput` (native pickers), `Textarea` (`autoResize`), `Select` namespace (Radix), `Checkbox` (indeterminate), `RadioGroup` namespace, `Switch` (RTL-aware) and `FileInput` (drag and drop, single or multiple, type/size/count limits, submits with forms). `Input` gains `start`/`end` slots and keeps emails, phones, URLs and numbers left-to-right. `Field` now wires its control automatically (id, aria-describedby, aria-invalid, required, disabled), makes `id` optional and adds `required` and `disabled`. Dark mode sets `color-scheme: dark` for native pickers.
- e08ee98: Sidebar.Group: add `collapsible` (with `defaultOpen`, or controlled `open`/`onOpenChange`) so users can expand and collapse groups by their label. Animated, keyboard accessible, and always fully expanded when the sidebar is collapsed to icons.

### Patch Changes

- Updated dependencies [e08ee98]
  - @foundry-kit/utils@0.2.0
