'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useStore } from '@nanostores/react';
import { $auth } from '@/state/auth';
import { useCloudStore } from '@/hooks/use-cloudstore';
import type { Document } from '@shared-types';
import cloudStore from '@/lib/cloudstore';
import { useDocumentPermissions } from '@/hooks/use-document-permissions';
import { EditableTitle } from './editable-title';
import { DocumentHeader } from './document-header';
import { Button } from '@/components/ui/button';
import { MessagesSquare, PenTool } from 'lucide-react';
import { editorActions, editorUIState } from '@/state/editor';
import { useComments } from '@/hooks/use-comments';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface EditorHeaderContentProps {
  documentId: string;
  onDocumentLoad?: (document: Document) => void;
}

export function EditorHeaderContent({ documentId, onDocumentLoad }: EditorHeaderContentProps) {
  const { user: currentUser } = useStore($auth);
  const { updateDocument } = useCloudStore();
  const [documentData, setDocumentData] = useState<Document | null>(null);
  const [isSignaturePanelOpen, setIsSignaturePanelOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isCommentsSidebarOpen = useStore(editorUIState).isCommentsSidebarOpen;
  const { comments } = useComments(documentId);

  // Load document from CloudStore
  useEffect(() => {
    if (!documentId || !currentUser) return;

    let watcher: any = null;

    const startWatching = async () => {
      try {
        const documentsCollection = cloudStore.collection('documents');
        const query = cloudStore.query.where('_id', 'EQUAL', documentId);

        watcher = documentsCollection.watch(query, ({ collection: docs }: { collection: Document[] }) => {
          const doc = docs?.[0];
          if (doc) {
            setDocumentData(doc);
            onDocumentLoad?.(doc);
          }
        });
      } catch (error) {
        console.error('[EditorHeaderContent] Failed to watch document:', error);
      }
    };

    startWatching();

    return () => {
      if (watcher && typeof watcher.stop === 'function') {
        watcher.stop();
      }
    };
  }, [documentId, currentUser, onDocumentLoad]);

  const permissions = useDocumentPermissions(documentData);

  const userSignatureRequest = useMemo(() => {
    if (!documentData || !currentUser) return null;
    return documentData.signatureRequests?.find(
      req => req.status === 'pending' && (
        req.userId === currentUser.id ||
        req.email === currentUser.email
      )
    );
  }, [documentData, currentUser]);

  const isDocumentLocked = useMemo(() => {
    if (!documentData?.signatureRequests?.length) return false;
    return documentData.signatureRequests.every(req => req.status === 'signed');
  }, [documentData?.signatureRequests]);

  const handleTitleChange = useCallback((newTitle: string) => {
    setDocumentData(prev => prev ? { ...prev, title: newTitle } : null);
  }, []);

  const handleTemplateSelect = useCallback((templateContent: string, templateTitle: string) => {
    // Template selection is handled by the Editor component
  }, []);

  if (!documentData) {
    return (
      <div className="flex items-center justify-between w-full">
        <div className="flex-shrink-0">
          <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        </div>
        <div className="h-8 w-32 bg-muted animate-pulse rounded" />
      </div>
    );
  }

  return (
    <>
      {/* Left: Document Title */}
      <div className="flex-shrink-0">
        <h1 className="text-sm font-medium truncate">{documentData.title}</h1>
      </div>

      {/* Right: Owner Label + Comment/Signature Buttons */}
      <div className="flex items-center gap-2">
        {/* Owner Role Badge */}
        {permissions?.accessLevel && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border",
                  permissions.accessLevel === 'owner' && "bg-purple-100 text-purple-700 border-purple-200",
                  permissions.accessLevel === 'editor' && "bg-blue-100 text-blue-700 border-blue-200",
                  permissions.accessLevel === 'viewer' && "bg-gray-100 text-gray-700 border-gray-200",
                  permissions.accessLevel === 'signer' && "bg-signer/10 text-signer border-signer/30"
                )}>
                  <div className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    permissions.accessLevel === 'owner' && "bg-purple-500",
                    permissions.accessLevel === 'editor' && "bg-blue-500",
                    permissions.accessLevel === 'viewer' && "bg-gray-500",
                    permissions.accessLevel === 'signer' && "bg-signer"
                  )} />
                  {permissions.accessLevel === 'owner' && 'Owner'}
                  {permissions.accessLevel === 'editor' && 'Editor'}
                  {permissions.accessLevel === 'viewer' && 'Viewer'}
                  {permissions.accessLevel === 'signer' && 'Signer'}
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  {permissions.accessLevel === 'owner' && 'Full access - Can edit, share, and delete'}
                  {permissions.accessLevel === 'editor' && 'Can edit and comment'}
                  {permissions.accessLevel === 'viewer' && 'Read-only access with commenting'}
                  {permissions.accessLevel === 'signer' && 'Can view and sign document'}
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}

        {/* Comments Toggle Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editorActions.setCommentsSidebarOpen(!isCommentsSidebarOpen)}
          className={cn(
            "relative h-8 w-8 p-0",
            isCommentsSidebarOpen && "bg-accent"
          )}
        >
          <MessagesSquare className="w-4 h-4" />
          {comments.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
              {comments.length}
            </span>
          )}
        </Button>

        {/* Signatures Toggle Button - Only show for signers */}
        {userSignatureRequest && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsSignaturePanelOpen(!isSignaturePanelOpen)}
            className={cn(
              "relative h-8 w-8 p-0",
              isSignaturePanelOpen && "bg-accent"
            )}
          >
            <PenTool className="w-4 h-4" />
            {(documentData?.signatures?.length || 0) > 0 && (
              <span className="absolute -top-1 -right-1 bg-green-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {documentData?.signatures?.length}
              </span>
            )}
          </Button>
        )}
      </div>
    </>
  );
}
