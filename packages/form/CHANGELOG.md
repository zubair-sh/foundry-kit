# @foundry-kit/form

## 0.2.0

### Minor Changes

- e08ee98: New package: React Hook Form bindings for the kit's controls. `Form` plus `FormInput`, `FormTextarea`, `FormNumberInput`, `FormPasswordInput`, `FormPhoneInput`, `FormDateInput`, `FormTimeInput`, `FormDateTimeInput`, `FormSelect`, `FormRadioGroup`, `FormCheckbox`, `FormSwitch`, `FormFileInput` and a render-prop `FormField`. Each field registers itself by `name` and shows its validation error, so a Zod schema via `zodResolver` works without extra wiring.
- e08ee98: `<FormField component={…}>` connects any control that takes `value`, `onChange` and `onBlur` (e.g. `RichTextEditor`), with its other props typed and passed through: `<FormField name="notes" label="Notes" component={RichTextEditor} placeholder="…" />`.
- e08ee98: `<FormField type="…" name="…" />` renders and registers the matching control; `FormField` with a `children` function still connects custom controls. `FormSelect`, `FormRadioGroup` and `FormCheckbox` accept `options`; `FormCheckbox` with `options` holds a `string[]`.
- e08ee98: `useForm` with `validations`: rule lists per field instead of a schema, e.g. `email: ["required", "email"]`, `qty: ["integer", ["min", 1], ["max", 99]]`. Rules: `required`, `email`, `url`, `integer`, `minLength`/`maxLength` (characters or list items), `min`/`max` (numbers or ISO dates), `pattern`, `matches` (another field), and custom (async) functions; any rule can carry its own message. Messages come from `FormMessagesProvider` or `useForm({ messages })` (`englishMessages` included). Fields with `"required"` get the asterisk automatically. Resolvers such as Zod still work, alone or together with `validations`.

### Patch Changes

- Updated dependencies [ae93862]
- Updated dependencies [ae93862]
- Updated dependencies [ae93862]
- Updated dependencies [3fa08bb]
- Updated dependencies [9c29000]
- Updated dependencies [3fa08bb]
- Updated dependencies [ae93862]
- Updated dependencies [3fa08bb]
- Updated dependencies [9c29000]
- Updated dependencies [ae93862]
- Updated dependencies [e08ee98]
- Updated dependencies [e08ee98]
- Updated dependencies [e08ee98]
- Updated dependencies [e08ee98]
  - @foundry-kit/ui@0.2.0
