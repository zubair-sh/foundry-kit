---
"@foundry-kit/form": minor
---

`useForm` with `validations`: rule lists per field instead of a schema, e.g. `email: ["required", "email"]`, `qty: ["integer", ["min", 1], ["max", 99]]`. Rules: `required`, `email`, `url`, `integer`, `minLength`/`maxLength` (characters or list items), `min`/`max` (numbers or ISO dates), `pattern`, `matches` (another field), and custom (async) functions; any rule can carry its own message. Messages come from `FormMessagesProvider` or `useForm({ messages })` (`englishMessages` included). Fields with `"required"` get the asterisk automatically. Resolvers such as Zod still work, alone or together with `validations`.
