---
"@foundry-kit/ui": minor
---

Add `alertDialog` (SweetAlert-style): `alertDialog.success/error/warning/info(title)` and `alertDialog.confirm({...})` return a promise that resolves to `true` (confirmed) or `false` (cancelled). Large animated tone icon, destructive confirms, async `onConfirm` with a spinner and inline error, queued one at a time. Render `<AlertDialogHost />` once; translate default labels with its `labels` prop.
