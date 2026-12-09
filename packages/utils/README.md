# @foundry-kit/utils

Framework-free helpers that run on server and client.

- `cn(...classes)`: merge Tailwind class names
- `formatMoney(minor, currency = "PKR", locale = "en-PK")`: amounts are integer minor units (paisa, cents)
- `formatNumber`, `formatDate`, `formatRelative`
- `slugify`, `initials`, `truncate`
- `Result<T, E>`, `tryCatch(promise)`, `assertNever`
