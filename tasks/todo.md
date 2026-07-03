# Clean Firestore Architecture Plan

## Confirmed Context

- Firebase CLI: native `firebase`, version `15.22.4`.
- Firebase project: `loom-legal-74e14`.
- Firestore database: `(default)`.
- Firestore edition/type: `STANDARD`, `FIRESTORE_NATIVE`.
- Firebase skills loaded from local disk:
  - `firebase-basics`
  - `firebase-firestore`
  - `firebase-auth-basics`
  - `firebase-security-rules-auditor`
- ctx7 docs used:
  - Firebase docs for `request.auth`, security rule field validation, role-based access.
  - Firebase JS SDK docs for modular Web SDK, `serverTimestamp()`, and converters.

## Plan Status

- [x] Verify native Firebase CLI/project/database edition.
- [x] Load local Firebase skills and relevant references.
- [x] Fetch current Firebase docs with ctx7.
- [x] Fan out subagents for schema, auth/rules, and Next boundaries.
- [x] Produce no-compatibility target architecture.
- [x] Implement the Clerk-to-Firebase auth bridge and Firestore chat persistence rewrite.

## Target Decision

Use Clerk for product/auth UI and Firebase Auth as the Firestore authority.

- Clerk remains the user-facing auth layer: `ClerkProvider`, shadcn-themed
  Clerk components, session UX, and future Clerk product features.
- A Next route verifies the Clerk session and mints a Firebase custom token.
- The browser signs into Firebase Auth with `signInWithCustomToken`.
- Firestore rules authorize with Firebase `request.auth.uid`.
- Browser code uses Firebase client SDK for auth state and realtime reads.
- Writes are explicit command APIs for documents, folders, chats, comments,
  signatures, sharing, and analyses.
- CloudStore compatibility is deleted, not adapted.

This is the clean bridge pattern: Clerk owns UX/session, Firebase Auth owns
Firestore authorization. Do not use Clerk local state directly as a substitute
for Firebase Auth in Firestore clients.

## Data Model

Use Firestore document IDs as entity IDs. Do not persist `_id` or `id` in root
documents. Embedded array items may keep local `id` fields.

Use Firestore `Timestamp` only. Writes use `serverTimestamp()`. No ISO string
timestamps and no nested `timestamp.createdAt` compatibility shape.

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

Root folder is `parentFolderId: null`, never the user ID.

## Auth Bridge

Create:

- `web/src/app/api/firebase/custom-token/route.ts`
  - Server route.
  - Uses `await auth()` from `@clerk/nextjs/server`.
  - Requires `isAuthenticated`.
  - Uses Firebase Admin Auth to create a custom token.
  - Uses Clerk `userId` as the Firebase UID unless a migration audit finds a
    hard blocker.
  - Adds minimal custom claims only when rules need them.

- `web/src/lib/firebase/admin.ts`
  - `server-only`.
  - Initializes Firebase Admin once.
  - Exports `adminAuth` and `adminDb`.

- `web/src/lib/firebase/client.ts`
  - Browser-only Firebase app, `auth`, `db`, emulator wiring.
  - Exports only client SDK objects.

- `web/src/lib/firebase/auth-client.ts`
  - `ensureFirebaseSession()`.
  - Calls `/api/firebase/custom-token`.
  - Calls `signInWithCustomToken`.
  - Waits until Firebase Auth is ready before Firestore listeners mount.
  - Signs Firebase out when Clerk signs out.

Rules:

- Firestore sees only Firebase Auth.
- Store `ownerId`, `authorId`, and `createdBy` as Firebase UID values.
- Because Firebase UID is minted from Clerk `userId`, the app can keep one
  stable user identifier while satisfying Firestore rules.

## Module Boundaries

Create:

- `web/src/lib/firebase/client.ts`: browser-only Firebase app, `auth`, `db`,
  emulator wiring.
- `web/src/lib/firebase/admin.ts`: `server-only` Firebase Admin, used only by
  route handlers.
- `web/src/lib/firebase/auth-client.ts`: `onAuthStateChanged`, sign-in/out, token helpers.
- `web/src/lib/firebase/paths.ts`: typed refs and queries.
- `web/src/lib/firebase/converters.ts`: typed converters and snapshot DTO mapping.
- `web/src/features/*/listeners.ts`: feature-scoped realtime listeners.
- `web/src/features/*/api.ts`: client fetch wrappers for command routes.
- `web/src/app/api/**/route.ts`: validated write commands.

Delete or replace:

- `web/src/lib/firestore-service.ts`
- `web/src/state/collections.ts`
- `web/src/state/documents.ts`
- `web/src/state/cloudstore-data.ts`
- `web/src/types/cloudstore.d.ts`
- CloudStore env vars/copy in `web/.env.example`, `web/src/lib/env.ts`, and comments.

## Listener Policy

- Home/sidebar listens only to owned folders/documents/chats.
- Editor listens to one document and its document-scoped comments.
- AI listens to one chat or the user's chat list, not broad global state.
- Shared-with-me queries use `roles.{uid}` or `sharing.activeUserIds array-contains uid`.
- No global all-comments watcher.
- No shared docs query that fetches `sharing.isShared == true` and filters client-side.

## Write Policy

Use command routes for writes:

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

Each route verifies a Firebase ID token, validates input with schemas, enforces
permissions with Admin reads, writes server timestamps, and returns typed DTOs.

For routes called immediately after Clerk sign-in, accept Clerk auth only for
the custom-token route. All Firestore data command routes should verify Firebase
ID tokens so API and rules share one authority.

## Rules Policy

Rules are still required because client listeners read Firestore directly.

Rules must:

- default deny;
- validate strict field allowlists;
- protect immutable fields such as `ownerId`, `authorId`, `createdBy`, `createdAt`;
- enforce string/list/map size limits;
- enforce enums for roles, statuses, severities, and suggestion types;
- allow reads only when a query can prove ownership/shared access;
- deny broad collection reads and schema-polluting writes.

The first implementation pass should generate prototype rules, then run the
firebase-security-rules-auditor attack checklist before deploy.

## Indexes

Add composite indexes for:

- `documents`: `ownerId + updatedAt desc`
- `documents`: `ownerId + parentFolderId + updatedAt desc`
- `documents`: `sharing.activeUserIds array-contains + updatedAt desc`
- `folders`: `ownerId + updatedAt desc`
- `folders`: `ownerId + parentFolderId + updatedAt desc`
- `chats`: `ownerId + updatedAt desc`
- `comments`: `resolved + createdAt desc`
- `analyses`: `createdBy + createdAt desc`
- `messages`: `createdAt asc`

Large fields such as page content, AI text, comments, and analysis summaries
should be considered for single-field index exemptions if not queried.

## Implementation Phases

1. Auth bridge foundation:
   - Keep Clerk and Clerk UI.
   - Add Firebase Admin server module.
   - Add `/api/firebase/custom-token`.
   - Add Firebase client Auth module with `signInWithCustomToken`.
   - Preserve the recent AI Elements/Vercel AI SDK chat UI contract:
     `web/src/components/ai/ai.tsx` now uses `useChat` for transient streamed
     messages and no longer has a global `$messages` nanostore. Chat persistence
     should bridge that UI state to Firestore message subcollections instead of
     restoring embedded `chat.messages` compatibility.
   - Ensure Firestore listeners wait for Firebase Auth, not only Clerk state.
   - Ensure Firebase signs out on Clerk sign-out.

2. Type/model foundation:
   - Introduce Firestore document types and DTO converters.
   - Remove `_id`/`id` persistence from root documents.
   - Normalize timestamps to Firestore `Timestamp`.

3. Data access split:
   - Create client/admin Firebase modules.
   - Replace `firestore-service.ts` with feature listeners and command APIs.

4. Schema migration:
   - Write a one-time migration from current collections into the clean schema.
   - Do not keep runtime fallback reads.
   - Clear or version local persistence to avoid queued writes against old shape.

5. Rules/indexes:
   - Rewrite `firestore.rules` for the clean schema.
   - Add `firestore.indexes.json`.
   - Run rules auditor checklist and syntax validation.

6. UI/hook refactor:
   - Update documents, folders, editor, comments, analyses, AI chat, sharing,
     signatures, and uploads to use the new DTOs and command routes.

7. Verification:
   - `firebase emulators:start --only auth,firestore`
   - rules unit tests with `@firebase/rules-unit-testing`
   - route tests for command permission checks
   - integration tests for owner CRUD, shared read, editor write denial, scoped
     comments, invalid schema rejection, and listener cleanup
   - `bun run lint`, `bun run test:run`, `bun run build`

## Open Decision Before Implementation

Resolved:

- Keep Clerk for UI/components/product features.
- Use Firebase custom-token sign-in for Firestore access.

Still decide before implementation:

- Whether Firebase UID should exactly equal Clerk `userId` or use an internal
  mapping collection. Default: Clerk `userId` as Firebase UID for simplicity and
  traceability.
- Which Clerk features must be projected into Firebase custom claims, if any.
  Default: none; use Firestore role documents/fields for document access.

## Fresh Session Handoff

Start from this file. The goal is not a compatibility patch. Build the clean
Clerk + Firebase bridge and Firestore model:

1. Clerk remains installed and visually integrated.
2. Firebase CLI project is `loom-legal-74e14`.
3. Firestore is Standard Native `(default)`.
4. Local Firebase and Clerk skills exist under `C:\Users\Imoss\.agents\skills`.
5. Use native `firebase` CLI, not `bunx firebase-tools`, because the user said
   it is installed and logged in.
6. Use ctx7 for current Firebase/Clerk/Next API details before implementation.
7. Do not preserve old CloudStore runtime shapes, aliases, fallback reads, or
   mixed timestamp formats.

## Review

- Implemented the Firebase custom-token bridge at `web/src/app/api/firebase/custom-token/route.ts`.
- Added browser/admin Firebase modules and connected Clerk sync to Firebase Auth.
- Reworked chat persistence from embedded messages to `chats/{chatId}/messages/{messageId}`.
- Updated Firestore rules and indexes for the new chat owner model.
- Verified with `bunx biome check` on the touched files and `bun run build` in `web/`.
- Deployed the missing Firebase Auth target (`anonymous`) to `loom-legal-74e14`; the custom-token exchange now returns 200 instead of `CONFIGURATION_NOT_FOUND`.

## Active Bug: Document Creation and Templates

- [x] Reproduce the blank document and templates API responses locally.
- [x] Identify which route returns HTML instead of JSON.
- [x] Patch the narrow route/client mismatch causing blank document creation and template listing failures.
- [x] Verify with focused Biome checks and `bun run build`.
- [x] Record the root cause and result here.

Result:

- Templates were failing because Clerk proxy treated `/api/templates` as public,
  then redirected authenticated users from that API route to `/home`; the client
  tried to parse the returned HTML page as JSON.
- Blank/template document creation was failing because the Firestore write did
  not include the `owner` field required by current Firestore rules and
  watchers.
- `TemplatePreviewModal` passed `showCloseButton` through to the Radix dialog
  DOM node; removing that prop fixes the React warning.
- Verified with `bunx biome check --write` on touched files and `bun run build`.

## Active Audit: Firestore Document Creation, Home, and Vault Wiring

- [x] Load local Firebase and Clerk skills.
- [x] Compare the create/open document flow to current Firestore rules.
- [x] Compare Home/Vault watchers to current Firestore rules.
- [x] Prove real Firebase Auth + Firestore can create/read/delete a document
      with the current rule shape.
- [x] Patch editor open flow to read `documents/{id}` directly instead of
      depending only on the global documents list.
- [x] Patch folder creation to write the rule/query-required `permissions.owner`
      and parent fields.
- [x] Stop global shared-doc and analysis watcher permission mismatches under
      the current rules.
- [ ] Finish the larger schema cleanup from compatibility fields
      (`owner`, `permissions.owner`, `ownerId`) to the planned `ownerId`
      model.

Result:

- Real backend capability is confirmed: a disposable custom-token Firebase user
  successfully created, read, and deleted a document in `loom-legal-74e14`
  using the current `documents/{id}` rule shape where `owner == request.auth.uid`.
- The immediate create/open path is viable when `createDocument()` writes the
  `owner` field and the app is running the latest bundle.
- The editor now reads `documents/{id}` directly before relying on the global
  collection listener, so a freshly-created document can open even if the
  global list is delayed.
- Home and Vault are wired to Firestore through `state/collections.ts`,
  `use-documents.ts`, and `use-folders.ts`, but they are still compatibility
  wired: documents use `owner`, folders use `permissions.owner`, and chats use
  `ownerId`.
- Folder creation now writes `permissions.owner`, `parents`, `tags`, and `meta`
  defaults so new folders satisfy the current rules and client filters.
- The legacy broad shared-doc query was disabled because current rules cannot
  authorize a collection query that fetches every shared document and filters
  client-side. Analyses now query/write `owner` to match their current rules.
- This means the app can work against the current deployed rules, but the big
  CloudStore-to-Firebase migration is not architecturally finished. The
  original clean plan still requires normalizing documents/folders to the
  `ownerId`/`parentFolderId`/`ancestorFolderIds` model and then tightening
  rules around that model.
- `DialogContent` now owns and strips the `showCloseButton` prop before it
  reaches Radix/DOM, so existing callers such as the share dialog do not leak an
  invalid React DOM attribute.

## Active Bug: Blank Document Spinner After Counter Increment

- [x] Use the screenshot/logs to distinguish template loading from document
      creation.
- [x] Check the real Firestore backend for newly-created documents.
- [x] Identify why the sidebar counter can increment while navigation never
      happens.
- [x] Move blank/template document creation to a server command route.
- [ ] Verify blank creation in the browser after restarting the dev server.

Result:

- The sidebar counter increment was not proof that the document reached the
  Firestore backend. It came from the browser Firestore SDK local cache/listener
  seeing a pending write.
- Real backend inspection showed no persisted documents, so `await setDoc()` in
  the browser was not completing and `router.push()` never ran.
- Added `POST /api/documents` and `GET /api/documents/[id]` backed by Firebase
  Admin and Clerk auth.
- `createDocument()` now waits for the server route to persist the document
  before returning an id. `getDocument()` now reads through the server route in
  the browser, so opening `/document/{id}` is not dependent on browser Firestore
  read transport.
