# Migration Status: Astro to Next.js

## Completed Tasks

### Infrastructure & Configuration
- ✅ Updated Next.js configuration (reactStrictMode: false, experimental features)
- ✅ Updated TypeScript config with path aliases (@/*, @shared-types, @repo/shadcn-ui/*)
- ✅ Copied .env.example and created adapted env.ts (NEXT_PUBLIC_ prefixes)
- ✅ Created Next.js middleware with CORS and security headers

### Code Migration
- ✅ Copied all static assets (public/, src/assets/)
- ✅ Copied all data files (src/data/)
- ✅ Copied all shared types (src/shared-types/)
- ✅ Copied all components (src/components/)
- ✅ Copied all hooks (src/hooks/)
- ✅ Copied all services (src/services/)
- ✅ Copied all state management (src/state/)
- ✅ Copied all lib/utils (src/lib/)
- ✅ Copied all styles (src/styles/)
- ✅ Copied dev components (src/dev/)
- ✅ Copied components.json (shadcn config)

### Updated Environment Variables
- Changed import.meta.env to process.env
- Updated all PUBLIC_ to NEXT_PUBLIC_ prefixes
- Fixed references in:
  - src/lib/endpoints.ts
  - src/hooks/use-pagination-config.ts
  - src/components/ai/ai.tsx
  - src/components/editor/page-wrapper.tsx

### Layout & Routing
- ✅ Created root layout with Providers component
- ✅ Created Providers component with AuthInitializer, SettingsDialog, Toaster
- ✅ Converted / (index) → redirect to /home
- ✅ Converted /home → Next.js page
- ✅ Converted /chat → Next.js redirect page
- ✅ Converted /chat/[id] → Next.js dynamic page

## Remaining Pages to Convert

The following Astro pages need to be converted to Next.js format:

### Auth Pages
- /auth/login → src/app/auth/login/page.tsx
- /auth/onboard → src/app/auth/onboard/page.tsx

### Document Pages
- /document/[id] → src/app/document/[id]/page.tsx
- /document/[id]/templates → src/app/document/[id]/templates/page.tsx

### Other Pages
- /folder/[id] → src/app/folder/[id]/page.tsx
- /shared → src/app/shared/page.tsx
- /vault → src/app/vault/page.tsx
- /sign/[id] → src/app/sign/[id]/page.tsx

## Key Patterns for Remaining Conversions

### Server-Side Cookie Access
```typescript
import { cookies } from 'next/headers';

export default async function Page() {
  const cookieStore = await cookies();
  const userCookie = cookieStore.get('lexa_user_data');
  const currentUserId = userCookie?.value ? JSON.parse(userCookie.value)?.id : null;
  
  if (!currentUserId) {
    redirect('/auth/login');
  }
}
```

### Client Component Pattern
```typescript
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { $auth } from '@/state/auth';
import { useStore } from '@nanostores/react';

export default function Page() {
  const router = useRouter();
  const { user } = useStore($auth);

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
    }
  }, [user, router]);

  return <YourComponent />;
}
```

### Dynamic Routes
- Use `params: Promise<{ id: string }>` for dynamic routes
- Resolve params with `React.useState` and `useEffect`

## Next Steps

1. **Create Remaining Pages**: Convert all remaining Astro pages using the patterns above
2. **Test Authentication Flow**: Verify login/onboard pages work correctly  
3. **Test Document Editor**: Ensure /document/[id] with Editor component works
4. **Test All Routes**: Navigate through all pages to verify functionality
5. **Update Environment Variables**: Create .env.local from .env.example
6. **Run Development Server**: `bun run dev` or `npm run dev`
7. **Fix TypeScript Errors**: Address any type errors that appear
8. **Test Build**: Run `bun run build` to ensure production build works

## Important Notes

- All components are already React components, so they work as-is
- Auth logic uses cookies and nanostores (already client-side)
- CloudStore integration is already in place
- Tiptap editor should work without changes
- AI chat WebSocket connections should work with existing adapter

## File Structure Comparison

```
Astro:                          Next.js:
├── src/pages/                  ├── src/app/
│   ├── index.astro            │   ├── page.tsx (redirect)
│   ├── home.astro             │   ├── home/page.tsx
│   ├── chat.astro             │   ├── chat/page.tsx
│   ├── chat/[id].astro        │   ├── chat/[id]/page.tsx
│   ├── auth/                  │   ├── auth/
│   │   ├── login.astro        │   │   ├── login/page.tsx
│   │   └── onboard.astro      │   │   └── onboard/page.tsx
│   ├── document/              │   ├── document/
│   │   └── [id]/              │   │   └── [id]/
│   │       ├── index.astro    │   │       ├── page.tsx
│   │       └── templates.astro│   │       └── templates/page.tsx
│   └── ...                    │   └── ...
└── src/layouts/               └── (integrated into pages/layout)
    ├── home-layout.astro      
    └── ai-layout.astro        
```

