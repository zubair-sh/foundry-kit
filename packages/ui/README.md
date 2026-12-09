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
import { Button, Field, Input, ThemeProvider, ThemeToggle } from "@foundry-kit/ui";
```

Restyle by overriding CSS variables such as `--primary`, `--radius` or `--app-font-sans`. Components contain no built-in text: pass translated labels as props.

## Layout and text

```tsx
<Stack direction={{ base: "column", md: "row" }} gap="lg">…</Stack>
<Grid columns={{ base: 1, sm: 2, lg: 4 }} gap="md">…</Grid>
<Grid minChildWidth="16rem">…</Grid>
<Box surface="card" border radius="lg" padding={{ base: "md", md: "lg" }}>…</Box>
<Text variant="h2" as="h1" tone="muted">…</Text>
```

Spacing scale: `none`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`. Breakpoints: `base`, `sm`, `md`, `lg`, `xl` (mobile-first).
