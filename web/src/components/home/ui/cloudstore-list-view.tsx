import { useStore } from '@nanostores/react';
import { $transformedDocuments, $documentsState, documentsActions, useDocumentsCollection } from '@/state/documents';
import { ListView, type IListViewProps, type IMenuAction } from './list-view';
import { useEffect, useState } from 'react';
import { Edit, Trash, Share, Copy, Download, ExternalLink } from "lucide-react";
import { PiInfo } from "react-icons/pi";
import { seedDocuments } from '@/lib/seed-documents';
import { Button } from '@/components/ui/button';

interface CloudStoreListViewProps extends Omit<IListViewProps, 'items' | 'isLoading'> {
  // CloudStore specific props can be added here
}

export function CloudStoreListView(props: CloudStoreListViewProps) {
  const documents = useStore($transformedDocuments);
  const { isLoading, error } = useStore($documentsState);
  const [renameDialog, setRenameDialog] = useState<{ open: boolean; item?: any; newName?: string }>({ open: false });
  
  // Initialize CloudStore collection
  useDocumentsCollection();

  // Custom menu actions that use CloudStore
  const cloudStoreMenuActions: IMenuAction[] = [
    {
      id: 'open',
      label: 'Open',
      icon: ExternalLink,
      onClick: (item) => {
        if (item.itemType === 'folder') {
          window.location.href = `/folder/${item.id}`;
        } else {
          window.location.href = `/document/${item.id}`;
        }
      }
    },
    {
      id: 'openInNewTab',
      label: 'Open in new tab',
      icon: ExternalLink,
      onClick: (item) => {
        if (item.itemType === 'folder') {
          window.open(`/folder/${item.id}`, '_blank');
        } else {
          window.open(`/document/${item.id}`, '_blank');
        }
      }
    },
    {
      id: 'showDetails',
      label: 'Show details',
      icon: PiInfo,
      onClick: (item) => {
        alert(`Details for: ${item.name}\nType: ${item.itemType}\nCreated: ${new Date(item.timestamp.createdAt).toLocaleString()}`);
      }
    },
    {
      id: 'rename',
      label: 'Rename',
      icon: Edit,
      separator: 'before' as const,
      onClick: (item) => {
        const newName = prompt(`Rename "${item.name}" to:`, item.name);
        if (newName && newName.trim() && newName !== item.name) {
          documentsActions.renameDocument(item.id, newName.trim())
            .then(success => {
              if (!success) {
                alert('Failed to rename document');
              }
            });
        }
      }
    },
    {
      id: 'share',
      label: 'Share',
      icon: Share,
      onClick: (item) => {
        // For now, copy share URL to clipboard
        const shareUrl = `${window.location.origin}/${item.itemType}/${item.id}/share`;
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          navigator.clipboard
            .writeText(shareUrl)
            .then(() => alert(`Share link for ${item.name} copied to clipboard!`))
            .catch(() => alert('Failed to copy share link'));
        } else {
          alert('Clipboard not supported');
        }
      }
    },
    {
      id: 'copy',
      label: 'Make a copy',
      icon: Copy,
      onClick: (item) => {
        const copyName = `${item.name} (Copy)`;
        documentsActions.createDocument(copyName, item.itemType)
          .then(success => {
            if (success) {
              alert(`Created copy: ${copyName}`);
            } else {
              alert('Failed to create copy');
            }
          });
      }
    },
    {
      id: 'download',
      label: 'Download',
      icon: Download,
      onClick: (item) => {
        // Mock download - in real app, implement actual download
        alert(`Download ${item.name} - implement download logic as needed`);
      }
    },
    {
      id: 'delete',
      label: 'Delete',
      icon: Trash,
      variant: 'destructive' as const,
      separator: 'before' as const,
      onClick: (item) => {
        if (confirm(`Are you sure you want to delete "${item.name}"?`)) {
          documentsActions.deleteDocument(item.id)
            .then(success => {
              if (!success) {
                alert('Failed to delete document');
              }
            });
        }
      }
    }
  ];

  // Show error if any
  useEffect(() => {
    if (error) {
      console.error('CloudStore documents error:', error);
    }
  }, [error]);

  return (
    <div>
      {/* Temporary seed button - remove in production */}
      {documents.length === 0 && !isLoading && (
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600 mb-2">No documents found. Want to add some test data?</p>
          <Button
            onClick={async () => {
              documentsActions.setLoading(true);
              await seedDocuments();
              documentsActions.setLoading(false);
            }}
            size="sm"
            variant="outline"
          >
            Add Sample Documents
          </Button>
        </div>
      )}
      
      <ListView
        {...props}
        items={documents}
        isLoading={isLoading}
        // Pass custom menu actions if needed, otherwise use default ListView actions
      />
    </div>
  );
}