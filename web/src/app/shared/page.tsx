'use client';

import { useEffect } from 'react';
import ReactHome from '@/components/home';
import { LiveListView } from '@/components/shared/ui/live-list-view';
import { useRouter } from 'next/navigation';
import { $auth } from '@/state/auth';
import { useStore } from '@nanostores/react';
import { searchActions } from '@/state/search';

export default function SharedPage() {
  const router = useRouter();
  const { user, isLoading } = useStore($auth);

  useEffect(() => {
    // Only redirect if auth initialization is complete and user is not authenticated
    if (!isLoading && !user) {
      router.push('/auth/login');
      return;
    }

    if (user) {
      searchActions.setCurrentPage('shared');
    }
  }, [user, isLoading, router]);

  // Show loading state while auth is initializing
  if (isLoading) {
    return null;
  }

  // Show nothing while redirecting
  if (!user) {
    return null;
  }

  return (
    <ReactHome pathname="/shared">
      <div className="px-2 md:px-4 py-2">
        <div className="mx-auto max-w-7xl flex flex-col gap-y-8">
          <LiveListView
            headlineText="Shared with me"
            showHeadline={true}
            defaultSortField="modified"
            collapsible={true}
            mode="folder-contents"
          />
        </div>
      </div>
    </ReactHome>
  );
}
