# Firebase + Clerk + Firestore Handoff

## Objective

Implement the clean architecture for this repo:

- Keep Clerk for UI, session UX, shadcn-themed auth components, and future Clerk features.
- Use Firebase Auth as the Firestore authorization authority.
- Bridge Clerk to Firebase Auth with Firebase custom tokens.
- Rebuild Firestore data access around clean schemas, strict rules, and explicit command routes.
- Delete CloudStore compatibility instead of preserving runtime fallbacks.

## Verified Local Context

- Repo: `D:\work\lexa-ui`
- App root: `D:\work\lexa-ui\web`
- Native Firebase CLI is installed and should be used.
- Firebase CLI version seen: `15.22.4`
- Firebase project: `loom-legal-74e14`
- Firestore database: `(default)`
- Firestore edition/type: `STANDARD`, `FIRESTORE_NATIVE`

## Skills And Docs Used

Local skills:

- `firebase-basics`
- `firebase-firestore`
- `firebase-auth-basics`
- `firebase-security-rules-auditor`
- `clerk`
- `clerk-nextjs-patterns`
- `clerk-custom-ui`
- `ai-sdk` for Vercel AI SDK context near chat code

ctx7 docs verified:

- Firebase custom auth tokens.
- Web `signInWithCustomToken`.
- Firestore Security Rules `request.auth.uid`.
- Firebase JS SDK `serverTimestamp()`.
- Firestore rule field validation and role-based access patterns.

## Architecture Decision

Do not remove Clerk. The most elegant architecture under the product constraint
is:

1. Clerk authenticates the user and renders UI components.
2. A Next route verifies Clerk with `await auth()` from `@clerk/nextjs/server`.
3. The route mints a Firebase custom token using Firebase Admin.
4. The browser signs into Firebase Auth with `signInWithCustomToken`.
5. Firestore listeners and rules use Firebase Auth.
6. Firestore rules authorize via `request.auth.uid`.

Default UID policy:

- Mint Firebase custom tokens with Clerk `userId` as the Firebase UID.
- Do not create a second user ID unless implementation discovers a hard blocker.

## Modules To Create

- `web/src/lib/firebase/client.ts`
  Browser-only Firebase app, Auth, Firestore, emulator wiring.

- `web/src/lib/firebase/admin.ts`
  `server-only` Firebase Admin app, `adminAuth`, `adminDb`.

- `web/src/lib/firebase/auth-client.ts`
  `ensureFirebaseSession`, `onAuthStateChanged`, sign-out bridge.

- `web/src/lib/firebase/paths.ts`
  Typed Firestore path/query builders.

- `web/src/lib/firebase/converters.ts`
  Firestore converters and DTO mapping.

- `web/src/app/api/firebase/custom-token/route.ts`
  Verifies Clerk session and returns Firebase custom token.

- `web/src/features/*/listeners.ts`
  Feature-scoped realtime listeners.

- `web/src/features/*/api.ts`
  Client wrappers for write command routes.

## Data Model

Use Firestore document IDs as entity IDs. Do not persist `_id` or `id` on root
documents. Embedded objects may have IDs.

Use Firestore `Timestamp` only. Writes use `serverTimestamp()`. No ISO timestamp
strings and no nested `timestamp.createdAt` compatibility shape.

Collections:

```txt
documents/{documentId}
documents/{documentId}/comments/{commentId}
documents/{documentId}/analyses/{analysisId}

folders/{folderId}

chats/{chatId}
chats/{chatId}/messages/{messageId}
```

Core fields:

- `documents`: `ownerId`, `parentFolderId`, `ancestorFolderIds`, `roles`,
  `title`, `pages`, `wordCount`, `sharing`, `file`, `createdAt`, `updatedAt`,
  `lastSavedAt`.
- `folders`: `ownerId`, `parentFolderId`, `ancestorFolderIds`, `name`,
  `category`, `tags`, `fileCount`, `childFolderCount`, `sharing`, `createdAt`,
  `updatedAt`.
- `chats`: `ownerId`, `title`, `preview`, `starred`, `tags`, `sourceFileIds`,
  `createdAt`, `updatedAt`, `lastMessageAt`.
- `messages`: `role`, `content`, `reasoning`, `sources`, `attachments`,
  `createdAt`.
- `comments`: `documentId`, `authorId`, `authorName`, `content`, `range`,
  `resolved`, `replies`, `suggestions`, `createdAt`, `updatedAt`.
- `analyses`: `documentId`, `createdBy`, `perspective`, `contractType`,
  `selectedText`, `riskScore`, `summary`, `redFlags`, `greenFlags`, `createdAt`.

Root folder is `parentFolderId: null`. Do not overload the user ID as root.

## Listener Policy

- Home/sidebar: owned folders/documents/chats only.
- Editor: one document and its document-scoped comments only.
- AI: one chat or user chat list only.
- Shared-with-me: query `roles`/`sharing.activeUserIds`, not broad `isShared`.
- No global comments watcher.
- No client-side filtering as the security boundary.

## Write Policy

Use explicit command routes:

- `POST /api/firebase/custom-token`
- `POST /api/documents`
- `PATCH /api/documents/[id]`
- `DELETE /api/documents/[id]`
- `POST /api/documents/[id]/duplicate`
- `POST /api/documents/[id]/share`
- `POST /api/documents/[id]/comments`
- `PATCH /api/documents/[id]/comments/[commentId]`
- `POST /api/documents/[id]/analyses`
- `POST /api/folders`
- `PATCH /api/folders/[id]`
- `POST /api/chats`
- `PATCH /api/chats/[id]`
- `POST /api/chats/[id]/messages`

Each data route should:

- verify Firebase ID token;
- validate input with a schema;
- enforce authorization with Admin reads;
- write `serverTimestamp()`;
- return typed DTOs.

Only the custom-token route should verify Clerk directly.

## Rules Policy

Rules must:

- default deny;
- use `request.auth.uid`;
- validate strict field allowlists;
- protect immutable fields such as `ownerId`, `authorId`, `createdBy`, `createdAt`;
- enforce string/list/map size limits;
- enforce enum values;
- allow reads only when ownership/shared access is provable by the query;
- reject schema pollution and broad reads.

Use `firebase-security-rules-auditor` before deployment.

## Indexes

Composite indexes likely needed:

- `documents`: `ownerId + updatedAt desc`
- `documents`: `ownerId + parentFolderId + updatedAt desc`
- `documents`: `sharing.activeUserIds array-contains + updatedAt desc`
- `folders`: `ownerId + updatedAt desc`
- `folders`: `ownerId + parentFolderId + updatedAt desc`
- `chats`: `ownerId + updatedAt desc`
- `comments`: `resolved + createdAt desc`
- `analyses`: `createdBy + createdAt desc`
- `messages`: `createdAt asc`

Consider single-field index exemptions for large unqueried text/content fields.

## Delete Or Replace

- `web/src/lib/firestore-service.ts`
- `web/src/state/collections.ts`
- `web/src/state/documents.ts`
- `web/src/state/cloudstore-data.ts`
- `web/src/types/cloudstore.d.ts`
- CloudStore env vars/copy in `web/.env.example`, `web/src/lib/env.ts`, and comments.

## Implementation Phases

1. Add Firebase Admin/client/Auth bridge modules.
2. Add `/api/firebase/custom-token`.
3. Ensure Firebase Auth session before any Firestore listener.
4. Introduce clean Firestore types/converters.
5. Split listeners by feature.
6. Add command routes for writes.
7. Migrate schema without runtime fallback reads.
8. Rewrite `firestore.rules` and `firestore.indexes.json`.
9. Remove CloudStore compatibility files/copy.
10. Verify with emulators, rules tests, route tests, integration tests, lint, and build.

## Verification Targets

- `firebase emulators:start --only auth,firestore`
- `@firebase/rules-unit-testing`
- owner document CRUD
- shared document read
- editor write denial
- document-scoped comments
- invalid schema rejection
- listener cleanup on logout
- `bun run lint`
- `bun run test:run`
- `bun run build`

## Important Notes

- Use native `firebase` CLI, not `bunx firebase-tools`, unless the user says otherwise.
- Use Bun for package management and scripts.
- Use ctx7 before implementing Firebase, Clerk, Next, or AI SDK API details.
- Do not add `Co-Authored-By: Claude` to commits.
- Recent commits migrated chat UI to AI Elements plus Vercel AI SDK `useChat`.
  The global `$messages` nanostore was removed, and the UI now keeps streamed
  messages in `useChat` state. The Firestore rewrite must preserve that UI
  contract while moving persistence from old embedded `chat.messages`/ISO-string
  writes to `chats/{chatId}/messages/{messageId}` with server timestamps.
