# @foundry-kit/editor

Rich text editor built on [Tiptap](https://tiptap.dev), themed with `@foundry-kit/ui`. Reads and writes HTML.

```bash
pnpm add @foundry-kit/editor
```

Let Tailwind see its classes, next to the ui line in your CSS:

```css
@source "../../node_modules/@foundry-kit/editor/dist";
```

```tsx
<RichTextEditor label="Description" placeholder="Describe the product…" name="description" />

// React Hook Form (@foundry-kit/form)
<FormField name="description" label="Description" component={RichTextEditor} placeholder="Describe the product…" />
```

Tools: bold, italic, underline, strike, headings, lists, quote, link, undo, redo (`tools` to pick). Translate every label with `labels`. An empty editor gives `""`. Always sanitize the HTML on the server before showing it to other users.
