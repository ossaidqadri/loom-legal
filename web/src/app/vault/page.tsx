'use client';

import { useEffect, useState } from 'react';
import ReactHome from '@/components/home';
import { LiveListView } from '@/components/shared/ui/live-list-view';
import { useRouter } from 'next/navigation';
import { $auth } from '@/state/auth';
import { useStore } from '@nanostores/react';
import { searchActions } from '@/state/search';

export default function VaultPage() {
  const router = useRouter();
  const authState = useStore($auth);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Give auth state time to initialize
    const timeout = setTimeout(() => {
      setIsChecking(false);
    }, 100);

    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    // Don't redirect while still checking
    if (isChecking) return;

    // Check if user is authenticated
    if (!authState.user && !authState.isLoading) {
      router.push('/auth/login');
      return;
    }

    if (authState.user) {
      searchActions.setCurrentPage('vault');
    }
  }, [authState.user, authState.isLoading, router, isChecking]);

  // Show loading while checking auth
  if (isChecking || authState.isLoading || !authState.user) {
    return null;
  }

  return (
    <ReactHome pathname="/vault">
      <div className="px-2 py-2 md:px-4 relative">
        <div className="max-w-7xl mx-auto flex flex-col gap-y-4">
          <div>
            <LiveListView
              headlineText="Vault"
              parent={authState.user.id}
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
