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
  const { user } = useStore($auth);

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
      return;
    }

    searchActions.setCurrentPage('shared');
  }, [user, router]);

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
