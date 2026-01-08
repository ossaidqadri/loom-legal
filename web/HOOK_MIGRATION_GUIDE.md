# Hook Migration Guide

## Overview

This guide shows how to progressively migrate `editor.tsx` to use the new hooks we've created. The hooks are designed to be drop-in replacements for existing logic, making the migration incremental and safe.

---

## New Hooks Available

### 1. `useDocumentLoader`
**Purpose**: Load document from CloudStore with permission checks

**Replaces**: Lines 268-366 in editor.tsx

**Before**:
```tsx
const [documentData, setDocumentData] = useState<Document | null>(null);
const [isLoadingDocument, setIsLoadingDocument] = useState(true);
const [documentError, setDocumentError] = useState<string | null>(null);
const notFoundTimeoutRef = useRef<NodeJS.Timeout | null>(null);

useEffect(() => {
  // ~100 lines of document loading logic with:
  // - Preview mode handling
  // - Collections store subscription
  // - Permission checks
  // - Grace period timeout
  // - Error handling
}, [documentId, currentUser, previewMode, initialContent]);
```

**After**:
```tsx
import { useDocumentLoader } from "@/hooks/use-document-loader";

const {
  document: documentData,
  isLoading: isLoadingDocument,
  error: documentError
} = useDocumentLoader({
  documentId,
  currentUserId: currentUser?.id,
  currentUserEmail: currentUser?.email,
  previewMode,
  initialContent,
});
```

**Benefits**:
- 100 lines → 10 lines
- Cleaner, reusable logic
- Better error handling
- Type-safe

---

### 2. `useCollaborationProvider`
**Purpose**: Manage Hocuspocus provider and Y.Doc

**Replaces**: Lines 128-131, 199-266 in editor.tsx

**Before**:
```tsx
const yDocRef = useRef<Y.Doc | null>(null);
if (!yDocRef.current) {
  yDocRef.current = new Y.Doc();
}
const [provider, setProvider] = useState<HocuspocusProvider | null>(null);

useEffect(() => {
  // ~50 lines of provider initialization:
  // - Dynamic import
  // - Connection handlers
  // - State updates
  // - Cleanup
}, [documentId, hocusPocusHost, previewMode]);

useEffect(() => {
  // Y.Doc cleanup
  return () => {
    if (yDocRef.current) {
      yDocRef.current.destroy();
    }
  };
}, []);
```

**After**:
```tsx
import { useCollaborationProvider } from "@/hooks/use-collaboration-provider";

const { provider, yDoc, isConnected } = useCollaborationProvider({
  documentId,
  hocusPocusHost,
  skipProvider: previewMode,
});
```

**Benefits**:
- 60 lines → 5 lines
- Memory leak prevention
- Consistent cleanup
- Connection state built-in

---

### 3. `useSignatureWorkflow`
**Purpose**: Handle all signature mark logic (DEDUPLICATES CODE!)

**Replaces**:
- `extractSignatureMarksFromEditor` helper (lines 99-112)
- Signature mark state (lines 171-179)
- `handleMarkClick` (lines 1117-1173)
- `handleSignatureComplete` (lines 1192-1288)
- `handleUnlockDocument` (lines 1290-1329)
- Event listener setup (lines 1176-1190)

**Before**:
```tsx
// Helper function (DUPLICATED 3 TIMES!)
const extractSignatureMarksFromEditor = (editor: any) => {
  if (!editor || editor.isDestroyed) return [];
  const marks: any[] = [];
  const { doc } = editor.state;
  doc.nodesBetween(0, doc.content.size, (node: any) => {
    if (node.type.name === "signatureMark") {
      marks.push(node.attrs);
    }
  });
  return marks;
};

// State
const [isSignaturePanelOpen, setIsSignaturePanelOpen] = useState(false);
const [signatureContext, setSignatureContext] = useState<...>(null);
const { signatureMarks, setSignatureMarks } = useEditorContent();

// Callbacks (200+ lines total)
const handleMarkClick = useCallback((markId: string) => { ... }, [...]);
const handleSignatureComplete = useCallback(async (...) => { ... }, [...]);
const handleUnlockDocument = useCallback(async () => { ... }, [...]);

// Event listener
useEffect(() => {
  const handleSignatureMarkClick = (event: any) => { ... };
  window.addEventListener("signature-mark-click", handleSignatureMarkClick);
  return () => window.removeEventListener(...);
}, [handleMarkClick]);
```

**After**:
```tsx
import { useSignatureWorkflow } from "@/hooks/use-signature-workflow";

const {
  signatureMarks,
  isSignaturePanelOpen,
  signatureContext,
  handleMarkClick,
  handleSignatureComplete,
  handleUnlockDocument,
  closeSignaturePanel,
} = useSignatureWorkflow({
  editor,
  document: documentData,
  currentUser,
  updateDocument,
  canUnlockDocument,
});
```

**Benefits**:
- 250+ lines → 15 lines
- **Deduplicates `extractSignatureMarksFromEditor` (was in 3 places!)**
- Single source of truth
- Event listeners managed internally
- Bulk signing support built-in

---

## Migration Strategy

### Phase 1: Start with Low-Risk Changes ✅ DONE
1. ✅ Created `EditorPageContainer` - visual fix for page settings
2. ✅ Integrated into editor.tsx (replaced hardcoded dimensions)
3. ✅ Fixed page settings dialog validation

### Phase 2: Adopt New Hooks Incrementally
**Recommended order**:

1. **Start with `useDocumentLoader`** (safest, most isolated)
   ```tsx
   // In editor.tsx, replace document loading logic:
   - Remove useState for documentData, isLoadingDocument, documentError
   - Remove notFoundTimeoutRef
   - Remove useEffect for document loading
   + Add useDocumentLoader hook
   ```

2. **Then `useCollaborationProvider`**
   ```tsx
   // Replace provider initialization:
   - Remove yDocRef
   - Remove provider state
   - Remove provider useEffect
   + Add useCollaborationProvider hook
   ```

3. **Finally `useSignatureWorkflow`** (biggest win, most complex)
   ```tsx
   // Replace ALL signature logic:
   - Remove extractSignatureMarksFromEditor helper
   - Remove signature state variables
   - Remove signature callbacks
   - Remove event listener setup
   + Add useSignatureWorkflow hook
   - Update component to use returned values
   ```

### Phase 3: Split Components (Future Work)
After hooks are adopted, editor.tsx will be much smaller (~1200 lines → ~800 lines).
Then we can split into:
- `editor-core.tsx` - Pure TipTap setup
- `editor-with-features.tsx` - Feature coordination
- `document-editor.tsx` - Top-level orchestration

---

## Testing Checklist

After each hook migration, verify:

### Document Loader
- [ ] Document loads correctly
- [ ] Preview mode works
- [ ] Permission checks work (owner/shared)
- [ ] "Not found" timeout shows after 4 seconds
- [ ] Access denied redirects to home

### Collaboration Provider
- [ ] Collaborative editing works
- [ ] Connection indicator updates
- [ ] No memory leaks (check DevTools)
- [ ] Preview mode skips provider

### Signature Workflow
- [ ] Can click signature marks
- [ ] Permission checks work (assigned to user)
- [ ] Signature panel opens
- [ ] Signing completes and saves
- [ ] Bulk signing works (floating button)
- [ ] Document unlock resets signatures
- [ ] No duplicate extractSignatureMarksFromEditor

---

## Current Status

### ✅ Completed
- EditorPageContainer created and integrated
- Page settings dialog cleaned up
- Validation fixed (5in margin limit)
- Three new hooks created and documented

### 🔄 Next Steps
1. Migrate editor.tsx to use `useDocumentLoader`
2. Migrate editor.tsx to use `useCollaborationProvider`
3. Migrate editor.tsx to use `useSignatureWorkflow`
4. Remove `use-editor-content.ts` (replaced by useSignatureWorkflow)
5. Simplify `use-editor-state.ts`

### 📊 Impact So Far
- **New files**: 4 (3 hooks + 1 component)
- **Deleted files**: 1 (page-wrapper.tsx)
- **Code quality**: Better separation of concerns
- **Visual fix**: Page settings now work correctly!

---

## Example: Full Migration Snippet

Here's what the top of a migrated editor.tsx would look like:

```tsx
export function DocumentEditor({ documentId, hocusPocusHost, ... }) {
  // 1. Document loading (replaces 100 lines)
  const {
    document: documentData,
    isLoading: isLoadingDocument,
    error: documentError
  } = useDocumentLoader({
    documentId,
    currentUserId: currentUser?.id,
    currentUserEmail: currentUser?.email,
    previewMode,
    initialContent,
  });

  // 2. Collaboration (replaces 60 lines)
  const { provider, yDoc, isConnected } = useCollaborationProvider({
    documentId,
    hocusPocusHost,
    skipProvider: previewMode,
  });

  // 3. Signatures (replaces 250+ lines)
  const {
    signatureMarks,
    isSignaturePanelOpen,
    signatureContext,
    handleMarkClick,
    handleSignatureComplete,
    handleUnlockDocument,
  } = useSignatureWorkflow({
    editor,
    document: documentData,
    currentUser,
    updateDocument,
    canUnlockDocument,
  });

  // Rest of component (much smaller now!)
  // ...
}
```

**Result**: Clean, maintainable, type-safe code with 400+ lines removed!
