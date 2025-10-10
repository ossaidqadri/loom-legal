'use client';

import { useEffect } from 'react';
import ReactHome from '@/components/home';
import { LiveListView } from '@/components/shared/ui/live-list-view';
import { useRouter } from 'next/navigation';
import { $auth } from '@/state/auth';
import { useStore } from '@nanostores/react';
import { searchActions } from '@/state/search';

export default function VaultPage() {
  const router = useRouter();
  const { user } = useStore($auth);

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
      return;
    }

    searchActions.setCurrentPage('vault');
  }, [user, router]);

  if (!user) {
    return null;
  }

  return (
    <ReactHome pathname="/vault">
      <div className="px-2 py-2 md:px-4 relative">
        <div className="max-w-7xl mx-auto flex flex-col gap-y-4">
          <div>
            <LiveListView
              headlineText="Vault"
              parent={user.id}
              showHeadline={true}
              defaultSortField="modified"
              collapsible={true}
              sortable={true}
            />
          </div>
        </div>
      </div>
    </ReactHome>
  );
}
