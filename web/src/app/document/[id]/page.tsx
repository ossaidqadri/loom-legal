'use client';

import React, { useEffect } from 'react';
import Editor from '@/components/editor/editor';
import ReactHome from '@/components/home';
import { useRouter } from 'next/navigation';
import { $auth } from '@/state/auth';
import { useStore } from '@nanostores/react';
import { searchActions } from '@/state/search';
import { editorUIState } from '@/state/editor';

export default function DocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { user } = useStore($auth);
  const [documentId, setDocumentId] = React.useState<string | null>(null);

  React.useEffect(() => {
    params.then((p) => setDocumentId(p.id));
  }, [params]);

  useEffect(() => {
    // Check if user is authenticated
    if (!user) {
      router.push('/auth/login');
      return;
    }

    if (!documentId) {
      router.push('/home');
      return;
    }

    // Set the current page context for search
    searchActions.setCurrentPage(`document/${documentId}`);

    // Listen for AI panel state changes and update header
    const unsubscribe = editorUIState.subscribe((state) => {
      const header = document.querySelector('header');
      
      if (state.isAIPanelOpen) {
        if (header) {
          header.style.paddingRight = '320px';
          header.style.transition = 'padding-right 0.3s ease-in-out';
        }
      } else {
        if (header) {
          header.style.paddingRight = '0';
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [user, documentId, router]);

  if (!user || !documentId) {
    return null;
  }

  return (
    <ReactHome pathname={`/document/${documentId}`} isEditorPage={true} hideSearch={true}>
      <div className="bg-neutral-200 h-full flex flex-col overflow-hidden relative" id="editor-container">
        <Editor documentId={documentId} hocusPocusHost="http://localhost:4321" />
      </div>
    </ReactHome>
  );
}
