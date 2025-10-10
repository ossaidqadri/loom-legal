'use client';

import React, { useEffect } from 'react';
import AI from '@/components/ai/ai';
import ReactHome from '@/components/ai';
import { useRouter } from 'next/navigation';
import { $auth } from '@/state/auth';
import { useStore } from '@nanostores/react';
import { searchActions } from '@/state/search';

export default function ChatIdPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const authState = useStore($auth);
  const [resolvedParams, setResolvedParams] = React.useState<{ id: string } | null>(null);
  const [isChecking, setIsChecking] = React.useState(true);

  React.useEffect(() => {
    params.then(setResolvedParams);
  }, [params]);

  React.useEffect(() => {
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
      // Set the current page context for search
      searchActions.setCurrentPage('home');
    }
  }, [authState.user, authState.isLoading, router, isChecking]);

  if (isChecking || authState.isLoading || !authState.user || !resolvedParams) {
    return null;
  }

  return (
    <ReactHome pathname={`/chat/${resolvedParams.id}`} chatId={resolvedParams.id}>
      <AI id={resolvedParams.id} />
    </ReactHome>
  );
}
