---
"@foundry-kit/supabase": patch
---

Ship the type declarations for `@foundry-kit/supabase/emails`: the build cleared `dist/` while the other entries were still being written, so `emails.d.ts` was missing from 0.2.0.
