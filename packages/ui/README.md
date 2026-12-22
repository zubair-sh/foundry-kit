# @foundry-kit/ui

Themeable, RTL-ready React 19 components on Tailwind CSS v4 design tokens.

```bash
pnpm add @foundry-kit/ui
```

```css
@import "tailwindcss";
@import "@foundry-kit/ui/styles.css";
@source "../../node_modules/@foundry-kit/ui/dist"; /* path from this CSS file to node_modules */
```

```tsx
import { Button, Drawer, Field, FoundryProvider, Input, ThemeToggle } from "@foundry-kit/ui";
```

Components contain no built-in text: pass translated labels as props.

## Theming

List only what differs from the kit, and pass it to the provider:

```ts
// src/theme.ts
import { defineTheme } from "@foundry-kit/ui";

const brand = { light: "oklch(0.55 0.13 175)", dark: "oklch(0.72 0.13 175)" };

export const theme = defineTheme({
  colors: { primary: brand, ring: brand }, // a value per mode, or one string for both
  radius: "0.5rem",
  font: "var(--font-geist-sans)", // e.g. a next/font variable
  storageKey: "my-app-theme", // light/dark options: defaultTheme, forcedTheme, enableSystem…
});
```

```tsx
<FoundryProvider theme={theme}>{children}</FoundryProvider>
```

Color names: `background`, `foreground`, `card`, `cardForeground`, `popover`, `popoverForeground`, `primary`, `primaryForeground`, `secondary`, `secondaryForeground`, `muted`, `mutedForeground`, `accent`, `accentForeground`, `destructive`, `success`, `warning`, `border`, `input`, `ring`. The provider writes them as CSS variables (`primaryForeground` → `--primary-foreground`) in `<head>`; overriding those variables in your own CSS still works too. `themeCss(theme)` returns the same CSS for use outside React.

## Layout and text

```tsx
<Stack direction={{ base: "column", md: "row" }} gap="lg">…</Stack>
<Grid columns={{ base: 1, sm: 2, lg: 4 }} gap="md">…</Grid>
<Grid minChildWidth="16rem">…</Grid>
<Box surface="card" border radius="lg" padding={{ base: "md", md: "lg" }}>…</Box>
<Text variant="h2" as="h1" tone="muted">…</Text>
```

Spacing scale: `none`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`. Breakpoints: `base`, `sm`, `md`, `lg`, `xl` (mobile-first).

## Page

Full pages (landing, sign-in) and the heading at the top of any page:

```tsx
<Page.Root>
  <Page.Header sticky>
    <Logo />
    <Button>Sign in</Button>
  </Page.Header>
  <Page.Main>
    <Page.Section width="md">…hero…</Page.Section>
    <Page.Section id="features" tone="muted" bordered>…</Page.Section>
  </Page.Main>
  <Page.Footer>…</Page.Footer>
</Page.Root>

<Page.Root tone="muted">            {/* sign-in: card centered in the space left */}
  <Page.Header bordered={false} width="full">…</Page.Header>
  <Page.Main align="center">…</Page.Main>
</Page.Root>

<Page.Heading>                      {/* any page, dashboard included */}
  <Page.Title>Orders</Page.Title>
  <Page.Description>Everything placed today.</Page.Description>
  <Page.Actions><Button>New order</Button></Page.Actions>
</Page.Heading>
```

`width` ("sm" | "md" | "lg" | "xl" | "full", default "xl") sets the content width of Header, Section, Footer and `Page.Container`. Sections with an `id` clear a sticky header when linked to.

## Forms

One component for every field: give `Field` a `type` and it renders the control, with label, hint, error and `aria-*` wired for you.

```tsx
<Field type="email" name="email" label="Email" hint="Receipts go here." />
<Field type="select" name="city" label="City" placeholder="Choose a city" options={cities} />
<Field type="radio" name="payment" label="Payment" options={methods} defaultValue="cod" />
<Field type="checkbox" name="channels" label="Notify me by" options={channels} />
```

Types: `text`, `email`, `search`, `url`, `password`, `tel`, `number`, `date`, `time`, `datetime`, `textarea`, `select`, `radio`, `checkbox`, `switch`, `file`. Options are `{ value, label, description?, disabled? }[]`.

The controls also work on their own (`<Input label="Full name" />`, `<Select.Root options={…} />`), and `<Field label="…">…</Field>` without `type` wraps any custom control. For React Hook Form see [Forms with validation](#forms-with-validation-foundry-kituiform); for rich text, [Rich text editor](#rich-text-editor-foundry-kituieditor).

## Forms with validation (`@foundry-kit/ui/form`)

React Hook Form bindings: each field registers itself, shows its validation error and wires labels and ARIA, in one tag. `react-hook-form` is an optional peer dependency; install it only if you use this:

```bash
pnpm add react-hook-form
pnpm add @hookform/resolvers zod   # only if you validate with Zod
```

### Validation rules

`useForm` from `@foundry-kit/ui/form` is React Hook Form's, plus `validations`: a list of rules per field.

```tsx
"use client";
import { Form, FormField, useForm } from "@foundry-kit/ui/form";

const form = useForm({
  defaultValues: { name: "", email: "", qty: 1, channels: [] },
  validations: {
    name: ["required", ["minLength", 2]],
    email: ["required", "email"],
    qty: ["required", "integer", ["min", 1], ["max", 99, "We ship 99 at most."]],
    channels: [["minLength", 1, "Pick at least one."]],
  },
});

<Form form={form} onSubmit={save}>
  <FormField type="text" name="name" label="Name" /> {/* gets the required asterisk */}…
</Form>;
```

| Rule                                      | Checks                                                           |
| ----------------------------------------- | ---------------------------------------------------------------- |
| `"required"`                              | not empty, not blank, not `[]`, not `false` (for "accept terms") |
| `"email"`, `"url"`, `"integer"`           | format                                                           |
| `["minLength", n]`, `["maxLength", n]`    | characters in a string, or items in a list (checkboxes, files)   |
| `["min", x]`, `["max", x]`                | numbers, or ISO dates/times as strings (`"2026-12-10"`)          |
| `["pattern", /regex/]`                    | matches the expression                                           |
| `["matches", "password"]`                 | equals another field                                             |
| `(value, values) => message \| undefined` | anything else; may be async                                      |

Rules other than `required` skip empty values. Any rule takes a custom message as its last item: `["required", "Tell us your name"]`.

The kit ships no wording: give messages once for the app, with `{min}`/`{max}` placeholders:

```tsx
"use client";
import { englishMessages, FormMessagesProvider } from "@foundry-kit/ui/form";

<FormMessagesProvider messages={locale === "ur" ? urduMessages : englishMessages}>{children}</FormMessagesProvider>;
```

`useForm({ messages })` overrides them for one form.

### Zod or another resolver

```tsx
"use client";
import { Form, FormField, useForm } from "@foundry-kit/ui/form";
import { Button } from "@foundry-kit/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z.object({
  email: z.email("Enter a valid email"),
  city: z.string().min(1, "Choose a city"),
  channels: z.array(z.string()).min(1, "Pick at least one"),
  terms: z.literal(true, { error: "Accept the terms" }),
});

const cities = [
  { value: "lahore", label: "Lahore" },
  { value: "karachi", label: "Karachi" },
];
const channels = [
  { value: "sms", label: "SMS" },
  { value: "email", label: "Email" },
];

export function SignupForm() {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: "", city: "", channels: [], terms: false },
  });
  return (
    <Form form={form} onSubmit={(values) => save(values)}>
      <FormField type="email" name="email" label="Email" />
      <FormField type="select" name="city" label="City" placeholder="Choose" options={cities} />
      <FormField type="checkbox" name="channels" label="Notify me by" options={channels} />
      <FormField type="checkbox" name="terms" label="I accept the terms" />
      <Button type="submit">Sign up</Button>
    </Form>
  );
}
```

| `type`                                                          | Value                                        |
| --------------------------------------------------------------- | -------------------------------------------- |
| `text`, `email`, `search`, `url`, `password`, `tel`, `textarea` | `string`                                     |
| `number`                                                        | `number \| undefined` (empty is `undefined`) |
| `date`, `time`, `datetime`                                      | ISO `string`                                 |
| `select`, `radio` (with `options`)                              | `string`                                     |
| `checkbox`                                                      | `boolean`; `string[]` with `options`         |
| `switch`                                                        | `boolean`                                    |
| `file`                                                          | `File[]`                                     |

Every field also accepts the control's own props (`placeholder`, `min`, `accept`…) plus `label` and `hint`.

For any other control that takes `value`, `onChange` and `onBlur`, such as the rich text editor, pass it as `component`. Its own props go on `FormField` and are type-checked:

```tsx
import { RichTextEditor } from "@foundry-kit/ui/editor";

<FormField name="notes" label="Notes" component={RichTextEditor} placeholder="Anything else?" />;
```

An empty editor gives `""`, so `"required"` works. `maxLength` counts the HTML, tags included.

When the control's props don't line up (say `onSelect` instead of `onChange`), pass a function as children:

```tsx
<FormField name="range" label="Dates">
  {(field) => <DateRangePicker value={field.value} onSelect={field.onChange} />}
</FormField>
```

The per-type components (`FormInput`, `FormSelect`, `FormCheckbox`…) are exported too, if you prefer them.

## Rich text editor (`@foundry-kit/ui/editor`)

Built on [Tiptap](https://tiptap.dev); reads and writes HTML. The Tiptap packages are optional peer dependencies; install them only if you use the editor (apps without it never download Tiptap):

```bash
pnpm add @tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extensions
```

```tsx
import { RichTextEditor } from "@foundry-kit/ui/editor";

<RichTextEditor label="Description" placeholder="Describe the product…" name="description" />

// With React Hook Form
<FormField name="description" label="Description" component={RichTextEditor} placeholder="Describe the product…" />
```

Tools: bold, italic, underline, strike, headings, lists, quote, link, undo, redo (`tools` to pick). Translate every label with `labels`. An empty editor gives `""`. Always sanitize the HTML on the server before showing it to other users. The existing `@source` line for the ui `dist` already covers its classes.

## Compound components

Components with related parts are namespaces with an explicit `Root`, and work in Server and Client Components:

```tsx
<Drawer.Root>
  <Drawer.Trigger asChild>
    <Button>Open</Button>
  </Drawer.Trigger>
  <Drawer.Content side="end">
    <Drawer.Header>
      <Drawer.Title>Edit</Drawer.Title>
    </Drawer.Header>
  </Drawer.Content>
</Drawer.Root>
```

Available: `Accordion`, `Alert`, `Banner`, `Breadcrumb`, `Card`, `Dialog`, `Drawer`, `Dashboard`, `RadioGroup`, `Select`, `Sidebar`.

Toasts: render `<Toaster />` once inside `<FoundryProvider>`, then call `toast("Saved")` from client code.

SweetAlert-style dialogs: render `<AlertDialogHost />` once, then `await alertDialog.confirm({ title: "Delete?", destructive: true })` resolves to `true` or `false`.
