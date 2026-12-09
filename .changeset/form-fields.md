---
"@foundry-kit/ui": minor
---

Add form fields: `NumberInput` (stepper), `PasswordInput` (show/hide), `PhoneInput` (country code, LTR), `DateInput`, `TimeInput`, `DateTimeInput` (native pickers), `Textarea` (`autoResize`), `Select` namespace (Radix), `Checkbox` (indeterminate), `RadioGroup` namespace, `Switch` (RTL-aware) and `FileInput` (drag and drop, single or multiple, type/size/count limits, submits with forms). `Input` gains `start`/`end` slots and keeps emails, phones, URLs and numbers left-to-right. `Field` now wires its control automatically (id, aria-describedby, aria-invalid, required, disabled), makes `id` optional and adds `required` and `disabled`. Dark mode sets `color-scheme: dark` for native pickers.
