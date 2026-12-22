---
"@foundry-kit/supabase": patch
---

The server client now waits for the request (`connection()`) before reading cookies, so `getUser`, `requireUser` and the auth helpers work in apps with Cache Components and partial prefetching instead of failing with "encountered the unstable value Date.now() while prerendering".
