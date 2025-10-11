# Bundle Optimization Guide

## Current Issues

### Bundle Sizes
- `/document/[id]`: **1.07 MB** (297 kB route + 102 kB shared)
- `/chat/[id]`: **722 kB** (516 kB route + 102 kB shared)
- `/home`: **834 kB** (40.2 kB route + 794 kB shared)

**Target**: Get routes under 150 kB each

---

## 🎯 Optimization Strategy

### 1. Dynamic Imports for Heavy Components

#### Priority 1: Lazy Load Editor ⚡ (Saves ~300-400 kB)

**File**: `src/app/document/[id]/page.tsx`

```typescript
// BEFORE (current)
import Editor from '@/components/editor/editor';

// AFTER
import dynamic from 'next/dynamic';

const Editor = dynamic(() => import('@/components/editor/editor'), {
  ssr: false,
  loading: () => <div className="flex items-center justify-center h-full">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
  </div>
});
```

#### Priority 2: Lazy Load AI Component ⚡ (Saves ~200-300 kB)

**File**: `src/app/chat/[id]/page.tsx`

```typescript
// BEFORE (current)
import AI from '@/components/ai/ai';

// AFTER
import dynamic from 'next/dynamic';

const AI = dynamic(() => import('@/components/ai/ai'), {
  ssr: false,
  loading: () => <div>Loading chat...</div>
});
```

#### Priority 3: Lazy Load ReactHome Conditionally

**Files**: Both document and chat pages

```typescript
// Only load ReactHome dynamically if it's heavy
// Check: src/components/home/index.tsx size
const ReactHome = dynamic(() => import('@/components/home'), {
  ssr: false
});
```

---

### 2. Split TipTap Extensions

#### Current Problem
`src/components/editor/editor.tsx` imports ALL extensions upfront:

```typescript
// These are ALL loaded immediately:
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { FontSize, TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import { Collaboration } from '@tiptap/extension-collaboration';
import { PaginationPlus, TableCellPlus, TableHeaderPlus, TablePlus, TableRowPlus } from "tiptap-pagination-plus";
import { CollaborationCaret } from "tiptap-collaboration-caret-plus";
```

#### Solution: Lazy Load Extensions

**Create**: `src/components/editor/extensions-loader.ts`

```typescript
// Load only essential extensions initially
export const loadEssentialExtensions = () => [
  // Dynamically import only when needed
];

export const loadCollaborationExtensions = () =>
  Promise.all([
    import('@tiptap/extension-collaboration'),
    import('tiptap-collaboration-caret-plus'),
    import('yjs')
  ]);

export const loadTableExtensions = () =>
  import('tiptap-pagination-plus').then(m => ({
    PaginationPlus: m.PaginationPlus,
    TablePlus: m.TablePlus,
    // ...
  }));
```

Then in `editor.tsx`:
```typescript
const [extensions, setExtensions] = useState([/* minimal set */]);

useEffect(() => {
  // Load collaboration only when connected
  if (isCollaborationEnabled) {
    loadCollaborationExtensions().then(exts => {
      setExtensions(prev => [...prev, ...exts]);
    });
  }
}, [isCollaborationEnabled]);
```

---

### 3. Optimize Imports

#### Problem: Barrel Imports
```typescript
// BAD - imports entire library
import { Button, Dialog, Card } from '@/components/ui';
```

#### Solution: Direct Imports
```typescript
// GOOD - tree-shakeable
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
```

**Action**: Update `next.config.ts`:

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
    optimizePackageImports: [
      'lucide-react',
      '@radix-ui/react-icons',
      'date-fns',
      'recharts'
    ],
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' }
    ],
  },
  modularizeImports: {
    'lucide-react': {
      transform: 'lucide-react/dist/esm/icons/{{kebabCase member}}',
      skipDefaultConversion: true,
    },
  },
};

export default nextConfig;
```

---

### 4. Code Splitting Strategy

#### Split Collaboration Features

**Create**: `src/components/editor/collaboration-wrapper.tsx`

```typescript
'use client';
import dynamic from 'next/dynamic';

const CollaborationFeatures = dynamic(
  () => import('./collaboration-features'),
  { ssr: false }
);

export function CollaborationWrapper({ enabled, children }) {
  if (!enabled) return children;
  return <CollaborationFeatures>{children}</CollaborationFeatures>;
}
```

#### Split AI Features

```typescript
const EditorAIChatPanel = dynamic(
  () => import('./editor-ai-chat-panel'),
  {
    ssr: false,
    loading: () => null // Already doing this ✅
  }
);
```

---

### 5. Optimize Dependencies

#### Check for Duplicate Dependencies

```bash
bun pm ls | grep -E "(react|yjs|tiptap)"
```

#### Replace Heavy Libraries

1. **date-fns** → Use only needed functions:
```typescript
// BAD
import { format, parseISO, addDays } from 'date-fns';

// GOOD
import format from 'date-fns/format';
import parseISO from 'date-fns/parseISO';
```

2. **lodash** → Use individual packages or native JS

3. **moment** → Already using date-fns ✅

---

### 6. Enable Bundle Analyzer

**Update**: `next.config.ts`

```typescript
import type { NextConfig } from "next";
import withBundleAnalyzer from '@next/bundle-analyzer';

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const nextConfig: NextConfig = {
  // ... existing config
};

export default bundleAnalyzer(nextConfig);
```

**Run**:
```bash
ANALYZE=true bun run build
```

This will open interactive bundle visualization in browser.

---

### 7. Server Components Optimization

#### Move More to Server Components

**Current**: Most pages are `'use client'`

**Opportunity**: Split into Server + Client parts

**Example**: `src/app/document/[id]/page.tsx`

```typescript
// page.tsx (Server Component)
import { DocumentPageClient } from './document-page-client';

export default async function DocumentPage({ params }) {
  const { id } = await params;

  // Fetch data on server
  const initialData = await fetchDocumentData(id);

  return <DocumentPageClient documentId={id} initialData={initialData} />;
}

// document-page-client.tsx (Client Component)
'use client';
export function DocumentPageClient({ documentId, initialData }) {
  // Client-side logic only
}
```

---

### 8. Optimize CloudStore

#### Current Issue
CloudStore initializes with all adapters/features

#### Solution: Lazy Initialize

```typescript
// src/lib/cloudstore.ts
let cloudStoreModule: typeof import('cloudstore') | null = null;

async function loadCloudStore() {
  if (!cloudStoreModule) {
    cloudStoreModule = await import('cloudstore');
  }
  return cloudStoreModule;
}

// Then initialize only when needed
```

---

### 9. Image Optimization

#### Add Image Config

```typescript
// next.config.ts
images: {
  formats: ['image/avif', 'image/webp'],
  deviceSizes: [640, 750, 828, 1080, 1200],
  imageSizes: [16, 32, 48, 64, 96],
  remotePatterns: [
    { protocol: 'https', hostname: '**' }
  ],
},
```

---

### 10. Production Optimizations

#### Enable Compression

```typescript
// next.config.ts
compress: true,
swcMinify: true,
```

#### Output Options

```typescript
// next.config.ts
output: 'standalone', // For Docker/self-hosted
```

---

## 📊 Implementation Priority

### Phase 1: Quick Wins (1-2 hours)
1. ✅ Dynamic import Editor component
2. ✅ Dynamic import AI component
3. ✅ Add `optimizePackageImports` to next.config
4. ✅ Enable bundle analyzer

**Expected savings**: 40-50% reduction

### Phase 2: Medium Effort (4-6 hours)
1. Split TipTap extensions
2. Optimize all component imports
3. Split Server/Client components
4. Code split collaboration features

**Expected savings**: Additional 20-30% reduction

### Phase 3: Deep Optimization (1-2 days)
1. Lazy load CloudStore
2. Chunk splitting strategy
3. Preload critical resources
4. Service worker for caching

**Expected savings**: Additional 10-20% reduction

---

## 🎯 Target Bundle Sizes

After optimizations:

| Route | Current | Target | Strategy |
|-------|---------|--------|----------|
| `/document/[id]` | 1.07 MB | **< 200 kB** | Lazy editor + split extensions |
| `/chat/[id]` | 722 kB | **< 150 kB** | Lazy AI + code split |
| `/home` | 834 kB | **< 150 kB** | Server components + lazy load |
| Shared chunks | 102 kB | **< 80 kB** | Tree shaking + optimize imports |

---

## 🔍 Monitoring

### After Each Change

```bash
# Build and check sizes
bun run build

# Analyze bundle
ANALYZE=true bun run build

# Check First Load JS for each route
```

### Key Metrics
- **First Load JS** should be < 200 kB per route
- **Route-specific JS** should be < 100 kB
- **Shared chunks** should be < 80 kB

---

## ⚡ Quick Start

1. **Run bundle analyzer** to see current state:
```bash
ANALYZE=true bun run build
```

2. **Implement Phase 1** (30 min each):
   - Dynamic import Editor
   - Dynamic import AI
   - Update next.config

3. **Measure improvement**:
```bash
bun run build
```

4. **Iterate** through Phase 2 & 3 as needed

---

## 📚 Resources

- [Next.js Bundle Analyzer](https://www.npmjs.com/package/@next/bundle-analyzer)
- [Next.js Optimization](https://nextjs.org/docs/app/building-your-application/optimizing)
- [React Lazy Loading](https://react.dev/reference/react/lazy)
- [TipTap Performance](https://tiptap.dev/guide/performance)
