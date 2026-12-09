---
"@foundry-kit/ui": minor
---

`<Field type="…">` renders the matching control (text, email, search, url, password, tel, number, date, time, datetime, textarea, select, radio, checkbox, switch, file); without `type` it still wraps custom children. `Select.Root`, `RadioGroup.Root` and `Checkbox` accept `options` (`{ value, label, description?, disabled? }[]`); `Checkbox` with `options` is a group whose value is a `string[]` (also exported as `CheckboxGroup`).
