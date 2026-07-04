# Plan: Match New Editor UI/UX to Old Editor

## Context

The new Tiptap-based editor (`src/components/tiptap-templates/simple/`) was built with different styling/layout than the existing old editor (`src/components/editor/`). Goal: align the new editor's look and feel with the old one while keeping the Tiptap 3 composable architecture.

**User decisions:**
- Keep: Role badges, bookmark toggle, unsaved indicator (yellow dot), AIFab, text menu bar (File/Edit/View/Insert/Tools)
- Drop: Signatures sidebar, MoreVertical dropdown
- Style: Teal brand (`#1d6360`), gray canvas (`bg-muted/30`), sharp corners (`radius: 0`)
- Collaboration avatars: SKIP — requires `@tiptap/extension-collaboration` + Yjs + a provider (significant architectural change)

**Design principles:**
- No `!important` overrides — use CSS cascade order
- Single CSS source of truth for brand/radius
- Native Tiptap APIs (`editor.chain().focus().undo().run()`)
- Firestore via `updateDocument()` — no custom events
- `$collections` store for live data — no duplicate state

---

## Step 1 — CSS: Teal brand + sharp corners (cascade override)

**File:** `src/styles/global.css`

Add at the end of the file, AFTER all `@import` statements. The tiptap runtime CSS is loaded via `@import "../styles/_variables.css"` which declares `--tt-brand-color-500: rgba(98,41,255,1)` in `:root`. Our later `:root` declaration in the same cascade wins naturally — no `!important` needed.

```css
/* global.css — teal brand + sharp corners (cascade override) */
:root {
  --tt-brand-color-500: #1d6360;  /* teal — replaces purple */
  --tt-brand-color-400: #1a5553;
  --tt-brand-color-600: #174d4b;
  --tt-brand-color-100: rgba(29, 99, 96, 0.1);
  --tt-brand-color-200: rgba(29, 99, 96, 0.2);
  --tt-brand-color-900: rgba(29, 99, 96, 0.9);
  --tt-radius-lg: 0px;
  --tt-radius-md: 0px;
  --tt-radius-sm: 0px;
}
```

---

## Step 2 — Canvas: bg-muted/30 outer + white shadow page

**File:** `src/components/tiptap-templates/simple/simple-editor.tsx`

Wrap the page content area in the old editor's canvas pattern (currently no outer wrapper):

```tsx
{/* Outer canvas — matches EditorPageContainer's bg-muted/30 */}
<div className="bg-muted/30 p-6">
  <div
    className="bg-white shadow-lg"
    style={{ width: paginationConfig.pageWidth }}
  >
    <Tiptap.Content className="simple-editor-content" />
  </div>
</div>
```

Remove any conflicting background on `.tiptap-page-wrapper`. Status bar keeps `bg-muted/[0.1]` (Tailwind v4 arbitrary opacity syntax).

---

## Step 3 — Wire unsaved tracking

**File:** `src/components/tiptap-templates/simple/simple-editor.tsx`

Add `onUpdate` to `useEditor` so every keystroke sets `editorUIState.hasUnsavedChanges = true`:

```tsx
const editor = useEditor({
  extensions: [...],
  onUpdate: () => {
    editorActions.markAsChanged();
  },
});
```

`editorActions` and `editorUIState` are imported from `@/state/editor`.

---

## Step 4 — Role Badge

**File:** `src/components/tiptap-templates/simple/simple-editor.tsx`

Reuse `useDocumentPermissions(document, user)` from `src/hooks/use-document-permissions.ts`. Create inline `RoleBadge` matching old editor styling:

```tsx
function RoleBadge({ document, user }: { document: Document; user: AuthUser }) {
  const { accessLevel } = useDocumentPermissions(document);

  const colors = {
    owner:  "text-purple-300 border-purple-500/50",
    editor: "text-blue-300  border-blue-500/50",
    viewer: "text-gray-300  border-gray-500/50",
    signer: "text-signer/70 border-signer/50",
  };
  const dotColor = {
    owner:  "bg-purple-400",
    editor: "bg-blue-400",
    viewer: "bg-gray-400",
    signer: "bg-signer/70",
  };

  return (
    <div className={cn(
      "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border cursor-help bg-transparent h-8",
      colors[accessLevel ?? "viewer"]
    )}>
      <div className={cn("w-1.5 h-1.5 rounded-full", dotColor[accessLevel ?? "viewer"])} />
      {accessLevel}
    </div>
  );
}
```

Place in toolbar right zone, before save status. Pass `liveDocument` and `authState.user` as props from `DocumentPage`.

---

## Step 5 — Bookmark toggle

**File:** `src/components/tiptap-templates/simple/simple-editor.tsx`

Read `isStarred` from live document via `$collections` store (already watching Firestore). No local state needed.

```tsx
import { Star } from "lucide-react";
import { updateDocument } from "@/lib/firestore-service";
import { showToast } from "@/lib/toast";

function BookmarkButton({ documentId, isStarred }: { documentId: string; isStarred: boolean }) {
  const handleClick = async () => {
    const success = await updateDocument(documentId, { isStarred: !isStarred });
    if (!success) showToast.error("Failed to update bookmark");
  };

  return (
    <Button variant="ghost" size="sm" onClick={handleClick} className="h-8 w-8 p-0" title="Bookmark">
      <Star className={cn("w-4 h-4", isStarred ? "fill-yellow-400 text-yellow-500" : "text-muted-foreground")} />
    </Button>
  );
}
```

---

## Step 6 — Unsaved indicator (yellow dot + "Unsaved changes")

**File:** `src/components/tiptap-templates/simple/simple-editor.tsx`

Read from existing `editorUIState` (no new state needed):

```tsx
const { hasUnsavedChanges, saveStatus } = useStore(editorUIState);

// In toolbar right zone:
{hasUnsavedChanges && saveStatus !== "saving" && (
  <div className="flex items-center gap-2">
    <div className="w-2 h-2 bg-yellow-500 rounded-full" />
    <span className="text-xs text-yellow-600">Unsaved changes</span>
  </div>
)}
```

---

## Step 7 — Text menu bar (File / Edit / View / Insert / Tools)

**File:** `src/components/editor/file-menu.tsx` (read-only source)

Import `FileMenu`, `EditMenu`, `ViewMenu`, `InsertMenu`, `ToolsMenu` from `file-menu.tsx` and render in toolbar left zone (leftmost group, before title).

Key adaptations per menu:

| Menu | Changes |
|---|---|
| `FileMenu` | Save → `editorActions.markAsChanged()`; Page Settings → open existing `PageSetup` component |
| `EditMenu` | Undo/Redo → use `editor.chain().focus().undo().run()` / `editor.chain().focus().redo().run()` (NOT `editorActions`) |
| `ViewMenu` | All stubs (`showToast.info`) — no changes |
| `InsertMenu` | All stubs — no changes |
| `ToolsMenu` | All stubs — no changes |

Menus use shadcn `DropdownMenu` (already in project) — no new UI primitives needed.

---

## Step 8 — AIFab

**File:** `src/components/editor/ai-fab.tsx` (reuse as-is)

`AIFab` reads `editorUIState.isAIPanelOpen` via nanostore `computed`. `EditorAIChatPanel` is already rendered in `SimpleEditor` and shares `editorUIState`. No modification needed.

Add `<AIFab />` inside `SimpleEditor` root `div`. Its `fixed bottom-6 right-6` is already baked into the component.

---

## Step 9 — Collaboration Avatars (SKIP + TODO)

Add a comment in toolbar where avatars would go:

```tsx
{/* TODO(collab-avatars): Requires @tiptap/extension-collaboration + Yjs + Hocusposus/TiptapCollabProvider */}
```

Out of scope for this session.

---

## Files to Modify

| File | Change |
|---|---|
| `src/styles/global.css` | Add `:root` cascade overrides for teal brand + zero radius |
| `src/components/tiptap-templates/simple/simple-editor.tsx` | Canvas wrapper, unsaved wire, RoleBadge, BookmarkButton, unsaved indicator, text menus, AIFab |
| `src/components/editor/file-menu.tsx` | Read-only source — import menus into new toolbar |

---

## Verification

1. `bun run lint --cache` — no new errors
2. Open `/document/[id]` — compare toolbar layout, brand color, corners, canvas
3. Type text → yellow "Unsaved changes" dot appears
4. Click bookmark star → `isStarred` toggles in Firestore
5. Role badge shows correct role
6. AIFab at bottom-right when AI panel closed
7. All 5 text menus open; Edit menu undo/redo works
