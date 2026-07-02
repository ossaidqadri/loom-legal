# Editor Refactor Plan

## Executive Summary

The editor codebase needs significant refactoring to fix visual issues, simplify code, and improve efficiency. The main pain points are:

1. **Page settings don't visually affect the editor** - PageWrapper exists but is never used
2. **editor.tsx is 1819 lines** - Monolithic, hard to maintain
3. **State management is chaotic** - 3+ parallel systems (nanostores, useState, hooks)
4. **Pagination plugin not receiving page width** - Only height is configured
5. **Duplicate code** - Signature extraction helper appears 3 times

---

## Phase 1: Fix Page Container & Visual Layout

### Problem
The `PageWrapper` component exists but is never imported or used. The editor has no visual container that reflects page settings (A4, Letter, landscape/portrait).

### Solution
Create a new `EditorPageContainer` component that:
- Wraps the TipTap `EditorContent`
- Sets correct page WIDTH based on settings (the pagination plugin handles height/pages)
- Creates the "Google Docs" illusion with proper shadows and background
- Responds reactively to page settings changes

### Files to Create/Modify
1. **Create** `src/components/editor/editor-page-container.tsx`
   - Single source of truth for page dimensions display
   - Consumes `pageSettingsState` directly
   - Renders white page on gray background with shadow
   - Sets width constraint that pagination plugin respects

2. **Modify** `src/lib/page-config.ts`
   - Add `getPageWidthInPixels()` helper
   - Ensure all dimension functions are exported cleanly

3. **Delete** `src/components/editor/page-wrapper.tsx` (unused, replaced)

### Technical Details
```tsx
// EditorPageContainer will provide:
- Centered white container with exact page width
- Gray background (var(--secondary))
- Box shadow for page effect
- Margin/padding coordination with PaginationPlus
- Responsive behavior (scrollable when page > viewport)
```

---

## Phase 2: Fix Page Settings Integration

### Problem
Page settings dialog updates state, but the editor doesn't properly respond. The pagination config doesn't include page width, and there's no live preview.

### Solution
1. Ensure `paginationConfig` computed value includes all necessary fields
2. Wire `EditorPageContainer` to use same config source
3. Add optional live preview in settings dialog

### Files to Modify
1. **`src/state/editor.ts`**
   - Ensure `paginationConfig` computed is the SINGLE source of truth
   - Remove duplicate computations elsewhere

2. **`src/components/editor/page-settings-dialog.tsx`**
   - Clean up local state sync (use simpler pattern)
   - Add page preview thumbnail
   - Fix validation consistency (5in vs 10in for margins)

3. **`src/hooks/use-editor-state.ts`**
   - Remove duplicate pagination config computation
   - Just re-export from state/editor.ts

---

## Phase 3: Split editor.tsx Into Smaller Components

### Problem
`editor.tsx` is 1819 lines handling: editor setup, document loading, collaboration, signatures, comments, AI, formatting, and rendering.

### Solution
Extract into focused components/hooks:

### New Files to Create

1. **`src/hooks/use-document-loader.ts`**
   - Handles loading document from collections
   - Manages loading/error states
   - Returns `{ document, isLoading, error, refresh }`

2. **`src/hooks/use-collaboration-provider.ts`**
   - Initializes HocuspocusProvider
   - Manages connection state
   - Cleanup on unmount
   - Returns `{ provider, isConnected, yDoc }`

3. **`src/hooks/use-signature-workflow.ts`**
   - All signature mark logic
   - `extractSignatureMarks()` function (deduplicated)
   - Mark click handling
   - Signature completion flow
   - Unlock document flow

4. **`src/components/editor/editor-core.tsx`** (~200 lines)
   - Pure TipTap editor setup
   - Extension configuration
   - Receives provider, document as props
   - No business logic

5. **`src/components/editor/editor-with-features.tsx`** (~300 lines)
   - Wraps EditorCore
   - Adds comments, signatures, AI features
   - Coordinates sidebars

6. **`src/components/editor/document-editor.tsx`** (~150 lines)
   - Top-level component (renamed from editor.tsx)
   - Uses hooks for loading/collaboration
   - Renders EditorWithFeatures inside EditorPageContainer

### Files to Delete (after migration)
- `src/components/editor/signer.tsx` - Legacy, functionality moved to signature-workflow

---

## Phase 4: Consolidate State Management

### Problem
State is scattered across:
- `nanostores` atoms (pageSettingsState, editorUIState, editorFormatState)
- Local `useState` in editor.tsx (activeCommentId, showCommentDialog, etc.)
- Custom hooks (useEditorState, useEditorContent, useEditorComments)

### Solution
Establish clear ownership:

1. **Global State (nanostores)** - Cross-component shared state only
   - `pageSettingsState` - Page dimensions/margins
   - `editorInstance` - TipTap editor reference
   - `editorUIState.saveStatus` - Persist indicator

2. **Feature Hooks** - Feature-specific state + logic
   - `useSignatureWorkflow` - All signature state
   - `useCommentFeature` - All comment state
   - `useAIFeature` - AI panel state

3. **Component State** - UI-only, component-local
   - Dialog open/close
   - Hover states
   - Selection menu position

### Files to Modify
1. **`src/state/editor.ts`**
   - Remove bloated `editorActions` object (660+ lines)
   - Keep only: atoms, computed values
   - Actions move to relevant hooks

2. **`src/hooks/use-editor-state.ts`**
   - Simplify to just aggregate state reads
   - Remove duplicate pagination computation

---

## Phase 5: Clean Up & Document

### Tasks
1. **Remove unused code**
   - `generatePageCSS()` in page-config.ts (if not using for print)
   - Header/footer config fields (if not implementing)
   - Debug div in PageWrapper (being deleted anyway)

2. **Add JSDoc comments** to:
   - All new hooks (purpose, params, returns)
   - EditorPageContainer (dimension logic)
   - State atoms (what they control)

3. **Verify pagination plugin integration**
   - Confirm width is respected via container
   - Test margin changes apply correctly
   - Test orientation changes work

---

## File Structure After Refactor

```
src/
├── components/editor/
│   ├── document-editor.tsx      (NEW - main entry, ~150 lines)
│   ├── editor-core.tsx          (NEW - pure TipTap setup, ~200 lines)
│   ├── editor-with-features.tsx (NEW - features wrapper, ~300 lines)
│   ├── editor-page-container.tsx (NEW - page visual container)
│   ├── editor-controls.tsx      (KEEP - toolbar)
│   ├── page-settings-dialog.tsx (MODIFY - cleaner state)
│   ├── selection-menu.tsx       (KEEP)
│   ├── signature-panel.tsx      (KEEP)
│   ├── signature-sidebar.tsx    (KEEP)
│   ├── analysis-dialog.tsx      (KEEP)
│   ├── comments/                (KEEP)
│   └── extensions/              (KEEP)
│
├── hooks/
│   ├── use-document-loader.ts      (NEW)
│   ├── use-collaboration-provider.ts (NEW)
│   ├── use-signature-workflow.ts   (NEW)
│   ├── use-editor-state.ts         (SIMPLIFY)
│   ├── use-editor-content.ts       (REVIEW/MERGE)
│   └── use-editor-comments.ts      (REVIEW/MERGE)
│
├── state/
│   └── editor.ts                   (SIMPLIFY - remove bloated actions)
│
└── lib/
    └── page-config.ts              (MODIFY - add width helper)
```

---

## Implementation Order

### Step 1: EditorPageContainer (Critical Path) ✅ COMPLETED
Fix the visual issue first - make page settings actually visible.
- ✅ Created EditorPageContainer with proper width calculation
- ✅ Added getPageWidthInPixels helper to page-config.ts
- ✅ Integrated into editor.tsx
- ✅ Deleted unused page-wrapper.tsx

### Step 2: Page Settings Fixes ✅ COMPLETED
Simplify and fix page settings integration.
- ✅ Fixed pagination config (container-based approach)
- ✅ Cleaned up page settings dialog state sync
- ✅ Fixed margin validation (5in limit consistency)

### Step 3: Extract Hooks ✅ COMPLETED
Create focused hooks from editor.tsx logic.
- ✅ Created use-document-loader.ts (replaces 100+ lines)
- ✅ Created use-collaboration-provider.ts (replaces 60+ lines)
- ✅ Created use-signature-workflow.ts (replaces 250+ lines, deduplicates code!)
- ✅ Documented migration strategy in HOOK_MIGRATION_GUIDE.md

### Step 4: Split Components 🔄 IN PROGRESS (Next Phase)
With clean hooks, components become thin wrappers.
- ⏳ Migrate editor.tsx to use new hooks
- ⏳ Split editor.tsx into smaller components

### Step 5: Final Cleanup ⏳ PENDING
Remove dead code, add docs, test thoroughly.

---

## Success Criteria

1. **Visual**: Changing page size/orientation immediately reflects in editor
2. **Code Size**: No file > 400 lines
3. **State**: Clear ownership, no duplicate computations
4. **Maintainability**: New features can be added without touching core editor
5. **Performance**: No unnecessary re-renders from state changes

---

## Questions to Clarify Before Starting

1. **Print support**: Should `generatePageCSS()` be wired up for printing?
2. **Headers/footers**: Are these planned features or should config be removed?
3. **Collaboration**: Is HocuspocusProvider setup stable or needs changes?
4. **AI features**: Keep inline or extract to separate component?

---

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Breaking existing functionality | Keep editor.tsx until new structure is proven |
| State migration issues | Gradual migration, test each state move |
| Pagination plugin edge cases | Test all page sizes/orientations thoroughly |
| Component coupling | Clear interfaces between new components |
