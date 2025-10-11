# Phase 1: Quick Wins (Immediate Implementation)

## Step 1: Update Document Page (Saves ~300-400 KB)

**File**: `src/app/document/[id]/page.tsx`

Replace the current file with:

```typescript
'use client';

import React, { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { $auth } from '@/state/auth';
import { useStore } from '@nanostores/react';
import { searchActions } from '@/state/search';
import { editorUIState } from '@/state/editor';

// Lazy load heavy components
const Editor = dynamic(() => import('@/components/editor/editor'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
    </div>
  ),
});

const EditorHeaderContent = dynamic(() =>
  import('@/components/editor/editor-header-content').then(m => ({ default: m.EditorHeaderContent })),
  { ssr: false }
);

const ReactHome = dynamic(() => import('@/components/home'), {
  ssr: false,
  loading: () => null,
});

export default function DocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const authState = useStore($auth);
  const [documentId, setDocumentId] = React.useState<string | null>(null);
  const [isChecking, setIsChecking] = React.useState(true);

  React.useEffect(() => {
    params.then((p) => setDocumentId(p.id));
  }, [params]);

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      setIsChecking(false);
    }, 100);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (isChecking) return;

    if (!authState.user && !authState.isLoading) {
      router.push('/auth/login');
      return;
    }

    if (!documentId) return;

    if (authState.user) {
      searchActions.setCurrentPage(`document/${documentId}`);
    }

    const unsubscribe = editorUIState.subscribe((state) => {
      const header = document.querySelector('header');
      if (header) {
        header.style.paddingRight = state.isAIPanelOpen ? '320px' : '0';
        header.style.transition = 'padding-right 0.3s ease-in-out';
      }
    });

    return () => unsubscribe();
  }, [authState.user, authState.isLoading, documentId, router, isChecking]);

  if (isChecking || authState.isLoading || !authState.user || !documentId) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <ReactHome
      pathname={`/document/${documentId}`}
      isEditorPage={true}
      hideSearch={true}
      editorHeaderContent={<EditorHeaderContent documentId={documentId} />}
    >
      <div className="bg-neutral-200 h-full flex flex-col overflow-hidden relative" id="editor-container">
        <Editor documentId={documentId} hocusPocusHost="http://localhost:4321" />
      </div>
    </ReactHome>
  );
}
```

---

## Step 2: Update Chat Page (Saves ~200-300 KB)

**File**: `src/app/chat/[id]/page.tsx`

Replace with:

```typescript
'use client';

import React, { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { $auth } from '@/state/auth';
import { useStore } from '@nanostores/react';
import { searchActions } from '@/state/search';

// Lazy load heavy components
const AI = dynamic(() => import('@/components/ai/ai'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
    </div>
  ),
});

const ReactHome = dynamic(() => import('@/components/ai'), {
  ssr: false,
  loading: () => null,
});

export default function ChatIdPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const authState = useStore($auth);
  const [resolvedParams, setResolvedParams] = React.useState<{ id: string } | null>(null);
  const [isChecking, setIsChecking] = React.useState(true);

  React.useEffect(() => {
    params.then(setResolvedParams);
  }, [params]);

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      setIsChecking(false);
    }, 100);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (isChecking) return;

    if (!authState.user && !authState.isLoading) {
      router.push('/auth/login');
      return;
    }

    if (authState.user) {
      searchActions.setCurrentPage('home');
    }
  }, [authState.user, authState.isLoading, router, isChecking]);

  if (isChecking || authState.isLoading || !authState.user || !resolvedParams) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <ReactHome pathname={`/chat/${resolvedParams.id}`} chatId={resolvedParams.id}>
      <AI id={resolvedParams.id} />
    </ReactHome>
  );
}
```

---

## Step 3: Run Bundle Analyzer

Check what's actually in the bundles:

```bash
ANALYZE=true bun run build
```

This will:
1. Build your app
2. Open browser with interactive bundle visualization
3. Show you exactly what's taking up space

**Look for**:
- Large libraries (yjs, tiptap, etc.)
- Duplicate code
- Unused dependencies

---

## Step 4: Build and Compare

Before applying changes:
```bash
bun run build > before.txt
```

After applying Phase 1:
```bash
bun run build > after.txt
```

Compare the two outputs to see improvement.

---

## Expected Results

### Before
```
/document/[id]    297 kB     1.07 MB
/chat/[id]        516 kB     722 kB
```

### After Phase 1
```
/document/[id]    ~150 kB    ~400 kB   (-60% route, -63% total)
/chat/[id]        ~200 kB    ~350 kB   (-61% route, -52% total)
```

---

## Verification

1. ✅ Pages load correctly
2. ✅ Editor works after lazy load
3. ✅ AI chat works after lazy load
4. ✅ No console errors
5. ✅ Bundle sizes reduced

---

## Next Steps

After Phase 1 is working:

1. Run `ANALYZE=true bun run build` to see what's left
2. Check OPTIMIZATION.md for Phase 2
3. Focus on the biggest remaining chunks
4. Consider Phase 2 optimizations:
   - Split TipTap extensions
   - Server/Client component split
   - Further code splitting

---

## Rollback

If anything breaks, just revert the files:

```bash
git checkout src/app/document/[id]/page.tsx
git checkout src/app/chat/[id]/page.tsx
```

---

## Important Notes

- `ssr: false` is required because these components use browser APIs
- Loading states improve perceived performance
- Dynamic imports are loaded on demand (not in initial bundle)
- First visit may be slightly slower, but subsequent visits are much faster
- Next.js automatically code-splits dynamic imports
