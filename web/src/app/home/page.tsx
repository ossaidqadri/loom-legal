'use client';

import { LiveFoldersView } from '@/components/shared/ui/live-folders-view';
import { LiveListView } from '@/components/shared/ui/live-list-view';
import { Banner } from '@/components/home/banner';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { $auth } from '@/state/auth';
import { useStore } from '@nanostores/react';
import { searchActions } from '@/state/search';
import ReactHome from '@/components/home';

export default function HomePage() {
  const router = useRouter();
  const { user } = useStore($auth);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Check if user is authenticated
    if (!user) {
      router.push('/auth/login');
      return;
    }

    // Set the current page context for search
    searchActions.setCurrentPage('home');

    // Check if banner should be shown (check cookie)
    const bannerClosed = document.cookie.includes('lx.popups.0152.cl=true');
    setShowBanner(!bannerClosed);
  }, [user, router]);

  if (!user) {
    return null;
  }

  return (
    <ReactHome pathname="/home">
      <div className="px-2 md:px-4 py-2">
        <div className="mx-auto max-w-7xl flex flex-col gap-y-8">
          {showBanner && <Banner />}

          <LiveFoldersView
            showHeadline={true}
            headlineText="Recent Folders"
            mode="recent-folders"
            defaultSortField="modified"
            collapsible={true}
            sortable={true}
          />
          <LiveListView
            headlineText="Quick Access"
            showHeadline={true}
            defaultSortField="modified"
            collapsible={true}
            sortable={true}
            mode="recent-files"
          />
        </div>
      </div>
    </ReactHome>
  );
}
