'use client';

import React, { useEffect } from 'react';
import AI from '@/components/ai/ai';
import { AIPanel } from '@/components/ai/navigation/ai-panel';
import { useRouter } from 'next/navigation';
import { $auth } from '@/state/auth';
import { useStore } from '@nanostores/react';
import { searchActions } from '@/state/search';

export default function ChatIdPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { user } = useStore($auth);
  const [resolvedParams, setResolvedParams] = React.useState<{ id: string } | null>(null);

  React.useEffect(() => {
    params.then(setResolvedParams);
  }, [params]);

  useEffect(() => {
    // Check if user is authenticated
    if (!user) {
      router.push('/auth/login');
      return;
    }

    // Set the current page context for search
    searchActions.setCurrentPage('home');
  }, [user, router]);

  if (!user || !resolvedParams) {
    return null;
  }

  return (
    <div className="flex h-screen w-full bg-background">
      <aside className="w-[280px] border-r bg-neutral-50 flex flex-col">
        <AIPanel chatId={resolvedParams.id} />
      </aside>
      <main className="flex-1 overflow-hidden">
        <AI id={resolvedParams.id} />
      </main>
    </div>
  );
}
