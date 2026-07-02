# Lessons

- When a user says a local skill exists but it is not in the advertised skill list, inspect the local skill directories directly before concluding it is unavailable.
- When the user confirms a native Firebase CLI is installed and logged in, use the native `firebase` command for Firebase context instead of defaulting to `bunx` or `npx`.
- When Clerk UI/components are a product requirement, do not frame removing Clerk as the only clean option; plan a Clerk UI plus Firebase Auth bridge and make the tradeoff explicit.
- When bridging Clerk to Firebase and reworking AI chat persistence, verify current local skills and current SDK docs first so the auth handoff and `useChat` lifecycle match the actual library contract.
- When Firebase custom-token sign-in returns `auth/configuration-not-found`, verify the project actually has an `auth` target in `firebase.json` and deploy that auth config before changing the client-side sign-in flow.
- When a same-origin API fetch fails with `Unexpected token '<'`, check Clerk proxy redirects before debugging JSON parsing; signed-in users must not be redirected away from public API routes.
- When a client Firestore create spins or silently fails, compare the written document fields against deployed rules; the write must include the exact ownership field the rules require.
- When a shadcn/Radix wrapper supports a convenience prop such as `showCloseButton`, define it on the wrapper and destructure it before spreading props to the primitive; do not leave custom wrapper props to leak onto DOM nodes.
- When a Firestore list counter increments but the awaited write never resolves, treat it as a possible local-cache pending write; verify the real backend before calling the write successful.
