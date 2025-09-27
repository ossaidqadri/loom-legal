import { useEffect, useState, useMemo } from 'react';
import cloudStore from '@/lib/cloudstore';
import type { Document, IFolderItem } from '@shared-types';
import type { IListItem } from '@/components/shared/ui/list-view';
import { useStore } from '@nanostores/react';
import { $auth } from '../state/auth';
import { useSharedFolders } from './use-shared-folders';

export function useDocuments(parent?: string, mode: 'recent-files' | 'folder-contents' = 'folder-contents') {
  const [documentsData, setDocumentsData] = useState<Document[]>([]);
  const user = useStore($auth);
  const [isLoading, setIsLoading] = useState(true);
  const { getFoldersByParent, folders: allFolders } = useSharedFolders();

  // Combine documents and folders data
  const documents = useMemo(() => {
    const documentItems: IListItem[] = documentsData.map(doc => ({
      id: doc._id,
      name: doc.title,
      location: doc.parents?.at(-1) || doc.parent || doc.location,
      size: doc.meta?.size || 0,
      timestamp: {
        modifiedAt: doc.updatedAt,
        createdAt: doc.createdAt,
      },
      owner: doc.owner,
      itemType: 'file' as const,
      meta: {
        type: doc.meta?.type || { mime: 'application/json', extension: 'json' },
        showPreview: false,
      },
      sharing: {
        isShared: doc.sharing?.isShared || false,
        sharedWith: doc.sharing?.sharedWith?.map(s => ({
          id: s.userId,
          access: s.access
        })) || []
      },
      tags: doc.tags || []
    }));

    // Use shared folders data
    const relevantFolders = mode === 'folder-contents' ? getFoldersByParent(parent || user?.id) : [];
    const folderItems: IListItem[] = relevantFolders.map(folder => ({
      id: folder.id,
      name: folder.name,
      location: folder.parent,
      size: 0,
      category: folder.category,
      timestamp: {
        modifiedAt: new Date(folder.timestamp.updatedAt),
        createdAt: new Date(folder.timestamp.createdAt),
      },
      owner: folder.permissions.owner,
      itemType: 'folder' as const,
      meta: {
        type: { mime: 'folder', extension: '' },
        showPreview: false,
        fileCount: folder.meta?.fileCount || 0,
      },
      sharing: {
        isShared: folder.permissions.sharedWith.length > 0,
        sharedWith: folder.permissions.sharedWith
      },
      tags: folder.tags || []
    }));

    return [...folderItems, ...documentItems];
  }, [documentsData, allFolders, mode, parent, user, getFoldersByParent]);

  useEffect(() => {
    if (!cloudStore || !user.user?.id) {
      return;
    }

    setIsLoading(true); // Ensure loading state is set when starting
    let documentsWatcher: any = null;

    const startWatching = () => {
      try {
        const documentsCollection = cloudStore.collection('documents');

        let documentsQuery = cloudStore.query.limit(50).orderBy('createdAt', 'DESCENDING').where('owner', 'EQUAL', user.user?.id);

        if (mode === 'recent-files') {
          // For recent files, don't filter by parent - show all recent documents only
        } else {
          // For folder contents, filter by parent folder
          const rootFolder = user.user?.id;
          const targetFolder = parent || rootFolder;
          if (targetFolder) {
            documentsQuery = documentsQuery.where('parents', 'ARRAY.ELEMENT_AT', { index: -1, value: targetFolder });
          }
        }

        // Watch documents only
        documentsWatcher = documentsCollection.watch(documentsQuery, ({ collection: data }: { collection: Document[] }) => {
          setDocumentsData(data || []);
          setIsLoading(false);
        });

      } catch (error) {
        console.error('Failed to watch collections:', error);
        setIsLoading(false);
      }
    };

    startWatching();

    return () => {
      if (documentsWatcher && typeof documentsWatcher.stop === 'function') {
        documentsWatcher.stop();
      }
    };
  }, [cloudStore, parent, mode, user]);

  return {
    documents,
    isLoading,
  };
}