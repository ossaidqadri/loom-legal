'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { $auth } from '@/state/auth';
import { useStore } from '@nanostores/react';
import { Templates } from '@/components/create/app-templates';
import ReactHome from '@/components/home';
import { searchActions } from '@/state/search';

export default function DocumentTemplatesPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const authState = useStore($auth);
  const [documentId, setDocumentId] = React.useState<string | null>(null);
  const [folderId, setFolderId] = React.useState<string | null>(null);
  const [isChecking, setIsChecking] = React.useState(true);

  React.useEffect(() => {
    params.then((p) => {
      // If id is "new", don't set documentId (document will be created when template is selected)
      if (p.id !== 'new') {
        setDocumentId(p.id);
      }
    });
  }, [params]);

  React.useEffect(() => {
    // Get folderId from query params
    const folderIdParam = searchParams.get('folderId');
    if (folderIdParam) {
      setFolderId(folderIdParam);
    }
  }, [searchParams]);

  // Set current page for search context
  React.useEffect(() => {
    searchActions.setCurrentPage('templates');
    return () => {
      searchActions.setCurrentPage('home');
    };
  }, []);

  // Give auth state time to initialize
  React.useEffect(() => {
    const timeout = setTimeout(() => {
      setIsChecking(false);
    }, 100);

    return () => clearTimeout(timeout);
  }, []);

  React.useEffect(() => {
    // Don't redirect while still checking
    if (isChecking) return;

    if (!authState.user && !authState.isLoading) {
      router.push('/auth/login');
    }
  }, [authState.user, authState.isLoading, router, isChecking]);

  if (isChecking || authState.isLoading || !authState.user) {
    return null;
  }

  return (
    <ReactHome pathname="/templates" hideSearch={false}>
      <div className="min-h-screen p-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Choose a Template</h1>
            <p className="text-neutral-600">Select a template to start your document</p>
          </div>
          <Templates folderId={folderId} />
        </div>
      </div>
    </ReactHome>
  );
}
