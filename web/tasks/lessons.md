# Lessons

- When both the prompt bar and suggestion pills fail, diagnose the shared send path first. For chat, verify route middleware, API response shape, and stream lifecycle before changing button or input behavior.
- For new chat creation, avoid `router.push` while an AI SDK stream is in flight. Updating the URL with the native History API keeps the active `useChat` instance alive and avoids remount races.
- In PowerShell, quote agent-browser refs like `'@e22'`; unquoted refs are parsed specially and can make browser automation target the wrong thing.
- If Firestore network traffic contains `databases/[object Object]`, check for `getFirestore(app, settings)`. Current SDK settings belong in `initializeFirestore(app, settings)`, while the second `getFirestore` argument is a database id string.
- When a user references an external logo folder and then supplies an image, treat the supplied image/path as the source of truth. Do not infer a similarly named asset; update paths and MIME types to match the actual asset format.
