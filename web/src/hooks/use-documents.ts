import { useEffect, useState } from 'react';
import cloudStore from '@/lib/cloudstore';
import type { Document, IFolderItem } from '@shared-types';
import type { IListItem } from '@/components/shared/ui/list-view';
import { useStore } from '@nanostores/react';
import { $auth } from '../state/auth';

export function useDocuments(parent?: string, mode: 'recent-files' | 'folder-contents' = 'folder-contents') {
  const [documents, setDocuments] = useState<IListItem[]>([]);
  const user = useStore($auth);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!cloudStore) {
      setIsLoading(false);
      return;
    }

    let documentsWatcher: any = null;
    let foldersWatcher: any = null;
    let documentsData: Document[] = [];
    let foldersData: IFolderItem[] = [];

    const updateCombinedResults = () => {
      const documentItems: IListItem[] = documentsData.map(doc => ({
        id: doc._id,
        name: doc.title,
        location: doc.parent,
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

      const folderItems: IListItem[] = mode === 'folder-contents' ? foldersData.map(folder => ({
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
      })) : [];

      const allItems = [...folderItems, ...documentItems];
      setDocuments(allItems);
      setIsLoading(false);
    };

    const startWatching = () => {
      try {
        const documentsCollection = cloudStore.collection('documents');
        const foldersCollection = cloudStore.collection('folders');

        let documentsQuery = cloudStore.query.limit(50).orderBy('createdAt', 'DESCENDING').where('owner', 'EQUAL', user.user?.id);
        let foldersQuery = cloudStore.query.limit(50).orderBy('timestamp.createdAt', 'DESCENDING').where('permissions.owner', 'EQUAL', user.user?.id);

        if (mode === 'recent-files') {
          // For recent files, don't filter by parent - show all recent documents only
        } else {
          // For folder contents, filter both by parent folder
          const rootFolder = user.user?.id;
          const targetFolder = parent || rootFolder;
          if (targetFolder) {
            documentsQuery = documentsQuery.where('parents', 'ARRAY.ELEMENT_AT', { index: -1, value: targetFolder });
            foldersQuery = foldersQuery.where('parent', 'EQUAL', targetFolder);
          }
        }

        // Watch documents
        documentsWatcher = documentsCollection.watch(documentsQuery, ({ collection: data }: { collection: Document[] }) => {
          documentsData = data || [];
          updateCombinedResults();
        });

        // Watch folders only for folder-contents mode
        if (mode === 'folder-contents') {
          foldersWatcher = foldersCollection.watch(foldersQuery, ({ collection: data }: { collection: IFolderItem[] }) => {
            foldersData = data || [];
            updateCombinedResults();
          });
        } else {
          updateCombinedResults();
        }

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
      if (foldersWatcher && typeof foldersWatcher.stop === 'function') {
        foldersWatcher.stop();
      }
    };
  }, [cloudStore, parent, mode]);

  return {
    documents,
    isLoading,
  };
}