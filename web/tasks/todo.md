# Chat Send Reliability Refactor

## Plan

- [x] Verify current AI SDK, Clerk, and Next.js routing patterns before changing code.
- [x] Refactor the chat API boundary so `/api/chat` performs explicit Clerk auth and returns API responses, not page redirects.
- [x] Refactor new-chat submission so the active `useChat` instance is not destroyed mid-stream.
- [x] Tighten Firestore creation failure handling so failed chat creation does not silently proceed.
- [x] Run focused verification against the existing local dev server and document results.

## Scope Guard

- Keep the current AI SDK `useChat` + `DefaultChatTransport` model.
- Do not replace MiniMax provider or introduce a new backend service.
- Do not refactor unrelated editor, template, or admin type errors.
- Keep the fix minimal but root-cause level: no delayed timers or optimistic-only hacks.

## Review

- `bunx biome check src\components\ai\ai.tsx src\app\api\chat\route.ts src\proxy.ts` passed.
- `curl.exe -i -X POST http://127.0.0.1:4321/api/chat ...` now returns JSON `401 Unauthorized` instead of a Clerk login HTML page for unauthenticated API clients.
- `bunx tsc --noEmit --pretty false --skipLibCheck` still exits nonzero because of existing unrelated repo-wide type errors; filtering the output for the changed files returned no matches.
