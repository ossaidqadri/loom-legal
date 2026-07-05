# Plan: Best-Practice Template to SimpleEditor Refactor

## Context
User wants the complete template-to-document-to-new-editor flow refactored to current best practices for Tiptap, Firebase, Next.js, and Vercel. Premium template features are dropped. Legacy editor code must not define the solution. Use deterministic conversion, server-owned document creation, and canonical Tiptap JSON persistence.

## Checklist
- [ ] Inspect current template APIs, UI, types, document creation, and SimpleEditor load/save behavior.
- [ ] Remove premium template tier/access/upgrade code from active template flow.
- [ ] Split template list metadata from full template content.
- [ ] Add deterministic HTML-to-Tiptap JSON conversion tooling using the app's Tiptap schema/extensions.
- [ ] Convert static template source to Tiptap JSON content.
- [ ] Add server-owned create-from-template route that accepts only a template id and writes trusted template content.
- [ ] Update template UI to fetch metadata for listing, fetch content for preview, and create documents by template id.
- [ ] Update SimpleEditor to load and save only `pages[0].content` as canonical Tiptap JSON.
- [ ] Verify conversion, API behavior, editor rendering, autosave persistence, build, and lint.

## Review
Pending.

# Plan: Selective New SimpleEditor UI Restoration

## Context
User wants the new SimpleEditor UI to selectively regain useful old-editor layout qualities without inheriting legacy editor code debt. Legacy `Editor`, `EditorControls`, and old shell wiring should be treated as visual/reference material only because the legacy editor will be deleted soon. Keep implementation Tiptap-native and Tailwind utility-first.

## Checklist
- [x] Confirm the old editor route used `HomePage`/`SiteHeader` with the app sidebar collapsed by default on editor pages.
- [x] Confirm the old `EditorControls` component depends on the legacy global editor state and should not be pasted wholesale into SimpleEditor.
- [x] Keep the document route on the new SimpleEditor path; do not reintroduce legacy route/header composition.
- [x] Split SimpleEditor into a clean two-zone new shell: document/header actions row plus formatting toolbar row.
- [x] Keep a compatible Tiptap-native formatting toolbar for File/Edit/View/Insert/Tools, undo/redo, blocks, marks, alignment, image, and page controls.
- [x] Use Tailwind utilities for layout and only minimal component-scoped CSS where the Tiptap primitive requires it.
- [x] Verify by read-only diff/status only; do not run formatter, typecheck, lint, or build unless asked.

## Review
Implemented on the new SimpleEditor path only. `src/app/document/[id]/page.tsx` still renders `SimpleEditor` directly and only sets the app sidebar collapsed by default. `simple-editor.tsx` now has a Tailwind utility-based top document/action bar plus a separate Tiptap-native formatting toolbar. Legacy `EditorHeaderContent`, `EditorControls`, and old editor route composition were not reused. Verification was limited to read-only `rg`, `git diff`, and `git status` per user instruction; no formatter, typecheck, lint, or build was run.

# Plan: Chat UI AI Elements + Streamdown Audit

## Context
User reports AI responses are getting "sidewalled" on the chat page. Goal for this turn is to inspect and report back first: determine whether the chat page is properly composed with AI Elements and Streamdown, identify layout/markdown causes, and recommend the smallest correct fix.

## Checklist
- [x] Inspect installed package versions and chat route/component wiring
- [x] Verify current AI Elements message/conversation/response guidance
- [x] Verify Streamdown usage against current docs
- [x] Inspect layout/CSS constraints that could sidewall assistant output
- [x] Report findings, root cause, and focused fix path

## Review
Static audit complete. The chat page uses the correct high-level AI Elements chain, and Streamdown styles/plugins are present. The likely sidewall bug is local layout: assistant messages inherit `max-w-[95%]` and `w-fit` bubble sizing, while the chat shell can also reserve a fixed `w-80` right panel. Assistant content should be full-width inside a centered readable column, while only user content should shrink-wrap as a bubble. Visual/browser verification was not run in an authenticated session during this report-first pass.

# Plan: Replace App Logo with Supplied WebP Asset

## Context
User wants the existing logo stripped and replaced with the supplied `D:\work\otherdev-web-v2\web\public\otherdev-chat-logo-32.webp` asset.

## Checklist
- [x] Locate current logo references in the app
- [x] Locate the supplied logo asset in the source project
- [x] Add the supplied WebP logo asset to this app
- [x] Update logo references and metadata MIME types
- [x] Remove the old shared SVG logo asset from active source
- [ ] Verify references/build do not break

## Review
Correction captured: `loom-avatar.svg` was the wrong inferred asset. Use `otherdev-chat-logo-32.webp`, matching the user-supplied image.

# Plan: Print-Ready Editor — Pagination + DOCX Export/Import

## Context
`SimpleEditor` at `src/components/tiptap-templates/simple/simple-editor.tsx` is a fully-featured rich text editor. User wants print-ready pages (A4 paginated layout with headers/footers) and DOCX round-trip — using RomikMakavana's open-source `tiptap-pagination-plus` instead of paid Tiptap Pro.

**Key finding**: `tiptap-pagination-plus@^3.1.0` is publicly on npm (MIT license) — it IS the open-source Pages equivalent. DOCX export/import is not in Romik's repos; will use `docx` library for browser-side export.

---

## Step 1: Install `tiptap-pagination-plus`

```bash
bun add tiptap-pagination-plus
```

Package is MIT-licensed, publicly available — no private registry needed.

Also add `docx` for browser-side DOCX generation:
```bash
bun add docx
```

---

## Step 2: Add PaginationPlus to SimpleEditor

**File**: `src/components/tiptap-templates/simple/simple-editor.tsx`

Import:
```ts
import { PaginationPlus, PAGE_SIZES } from 'tiptap-pagination-plus'
import type { PageSize } from 'tiptap-pagination-plus'
```

Add to extensions array (order matters — after StarterKit):
```ts
PaginationPlus.configure({
  enabled: true,
  pageHeight: PAGE_SIZES.A4.pageHeight,       // 1123
  pageWidth: PAGE_SIZES.A4.pageWidth,       // 794
  marginTop: 76,
  marginBottom: 76,
  marginLeft: 76,
  marginRight: 76,
  pageGap: 50,
  contentMarginTop: 10,
  contentMarginBottom: 10,
  pageBreakBackground: '#ffffff',
  pageGapBorderColor: '#e5e5e5',
  headerRight: 'Page {page}',
  headerLeft: '',
  footerRight: '',
  footerLeft: '',
}),
```

---

## Step 3: Add Pagination Controls to Toolbar

**New files**:
- `src/components/tiptap-ui/pagination-switch.tsx` — toggle ON/OFF switch
- `src/components/tiptap-ui/page-size-select.tsx` — A4/A3/Letter dropdown
- `src/components/tiptap-ui/header-footer-dialog.tsx` — dialog to edit header/footer content (based on Romik's `header-footer.tsx`)

**Add to `MainToolbarContent`**:
- Page size dropdown select
- Pagination toggle switch
- Header/Footer settings button (opens dialog)

**Toolbar button components** already in the project:
- Use existing `Button` component
- Use existing `Spacer`, `ToolbarGroup`, `ToolbarSeparator`

---

## Step 4: Header/Footer Dialog

**File**: `src/components/tiptap-ui/header-footer-dialog.tsx` (new)

Based on Romik's `header-footer.tsx`:
- Dialog with 4 mini-editors: header-left, header-right, footer-left, footer-right
- Each mini-editor uses StarterKit + Underline + TextStyle + Color
- `{page}` token replaced with `<span class="rm-page-number">` in footer / `rm-page-number-plus` in header
- Calls `editor.commands.updateHeaderContent()` and `editor.commands.updateFooterContent()`
- Per-page custom headers/footers via `pageNumber` param

---

## Step 5: CSS for Pagination Layout

**File**: `src/components/tiptap-templates/simple/simple-editor.css`

PaginationPlus injects its own CSS. Update wrapper to not conflict:
```css
.simple-editor-wrapper {
  overflow: hidden;
}

.simple-editor-content {
  overflow: auto;  /* Let PaginationPlus handle its own scroll */
}
```

PaginationPlus styles (injected via ProseMirror plugin) use CSS counters for page numbers — no extra CSS needed from us.

---

## Step 6: DOCX Export (Browser-Side)

**File**: `src/components/tiptap-ui/docx-export-button.tsx` (new)

Use `docx` library to generate `.docx` from Tiptap JSON:
```ts
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx'
import { Editor } from '@tiptap/core'

function exportToDocx(editor: Editor) {
  const json = editor.getJSON()
  // Convert json.content → docx Paragraphs
  const doc = new Document({ sections: [{ children: tiptapToDocx(json.content) }] })
  const blob = await Packer.toBlob(doc)
  // Trigger download
}
```

**Tiptap JSON → docx mapping**:
- `paragraph` → `Paragraph` with `TextRun`s
- `heading` → `Paragraph` with `HeadingLevel`
- `bold` mark → `TextRun({ bold: true })`
- `italic` mark → `TextRun({ italics: true })`
- etc.

**Note**: Full DOCX fidelity (tables, images, lists, styles) is complex — start with text-level export and iterate.

---

## Step 7: DOCX Import (Browser-Side)

**File**: `src/components/tiptap-ui/docx-import-button.tsx` (new)

Use `mammoth` library for DOCX → HTML → Tiptap JSON:
```bash
bun add mammoth
```

```ts
import { extractRawText } from 'mammoth'
import { Editor } from '@tiptap/core'

async function importDocx(file: File, editor: Editor) {
  const arrayBuffer = await file.arrayBuffer()
  const { value } = await mammoth.convertToArray({ arrayBuffer })
  // Convert HTML to Tiptap JSON using generateHTML from @tiptap/html
  const html = value
  editor.commands.setContent(html)
}
```

**Note**: `mammoth` preserves headings/lists/tables but loses marks. A full DOCX→Tiptap converter needs a custom transform — stub with basic import first.

---

## Step 8: Add Export/Import Buttons to Toolbar

**Add to `MainToolbarContent`**:
- Export DOCX button (download icon)
- Import DOCX button (upload icon)

Use existing icon components or lucide-react icons (`Download`, `Upload`).

---

## Step 9: Verify

1. `bun run build` — no type errors
2. `bun run lint --cache` — no new lint errors
3. Open document page — pagination view renders with A4 pages
4. Header/footer dialog updates page numbers
5. Export DOCX — file downloads
6. Import DOCX — file loads into editor

---

## Files to Modify / Create

| File | Change |
|------|--------|
| `package.json` | Add `tiptap-pagination-plus`, `docx` |
| `src/components/tiptap-templates/simple/simple-editor.tsx` | Add PaginationPlus extension + toolbar buttons |
| `src/components/tiptap-templates/simple/simple-editor.css` | Pagination overflow handling |
| `src/components/tiptap-ui/pagination-switch.tsx` | **New** — toggle switch |
| `src/components/tiptap-ui/page-size-select.tsx` | **New** — page format dropdown |
| `src/components/tiptap-ui/header-footer-dialog.tsx` | **New** — header/footer editor dialog |
| `src/components/tiptap-ui/docx-export-button.tsx` | **New** — export DOCX |
| `src/components/tiptap-ui/docx-import-button.tsx` | **New** — import DOCX |
| `src/lib/tiptap-utils.ts` | Fix placeholder image 404 |
| `src/app/document/[id]/page.tsx` | Page title |

# Plan: Clerk/Auth Log Export Diagnosis

## Context
User supplied `D:\download\lexa-ui-log-export-2026-07-03T12-38-42.json` and explicitly asked to use local Clerk skills. Goal is to inspect the export, identify the root cause, patch only the necessary code, and verify before calling it done.

## Checklist
- [x] Load relevant local Clerk skill guidance and confirm installed Clerk SDK version
- [x] Parse the log export for recurring auth, middleware, API, and client runtime failures
- [x] Trace the dominant failure back to current source files
- [x] Apply the smallest correct fix, keeping Clerk UI/session plus Firebase bridge architecture intact
- [x] Run focused verification and capture the result

## Review
The export showed repeated `/__clerk/npm/@clerk/...` requests failing as 307 redirects to `/auth/login` and earlier 404s. Current Clerk docs confirm `/__clerk/(.*)` should remain in the matcher for Clerk frontend API/proxy routes, so the fix is to allow that internal Clerk path through the custom public-route guard instead of redirecting it as an app page. Patched `src/proxy.ts` by adding `/__clerk/(.*)` to `isPublic`.

Verification: `bun run build` passed. `bunx biome check src\proxy.ts` passed after formatting that file. Repo-wide `bun run lint` still fails on existing unrelated Biome issues across many files.

# Plan: Clerk/Firebase Production Follow-Up

## Context
User confirmed `.env.production` is gitignored and should keep its own Clerk tokens, but production Firebase Admin vars must match the working local Firebase bridge so `/api/firebase/custom-token` does not fall back to Google default credentials.

## Checklist
- [x] Keep `.env.production` Clerk values unchanged
- [x] Copy only Firebase Admin server keys from `.env.local` to `.env.production`
- [x] Replace auth recovery pages using `UserProfile` with Clerk sign-in flow
- [x] Move Clerk `useClerk()` usage out of the global auth store and into a React component
- [x] Align the Clerk proxy static-file matcher with current docs
- [x] Run focused Biome checks and production build

## Review
`.env.production` now has `FIREBASE_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, and `FIREBASE_ADMIN_PRIVATE_KEY` set. The deployed Vercel error still requires those same keys to exist in Vercel project environment variables, because the local gitignored `.env.production` file is not committed. Source verification passed with `bunx biome check` on the edited files and `bun run build`.
