import { useEffect, useState } from 'react';
import cloudStore from '@/lib/cloudstore';
import type { Document } from '@shared-types';
import type { IListItem } from '@/components/shared/ui/list-view';
import { useStore } from '@nanostores/react';
import { $auth } from '../state/auth';

export function useDocuments() {
  const [documents, setDocuments] = useState<IListItem[]>([]);
  const user = useStore($auth);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // if (!cloudStore.isReady) {
    //   setIsLoading(false);
    //   return;
    // }

    let watchableCollection: any = null;

    const startWatching = () => {
      try {
        const documentsCollection = cloudStore?.collection('documents');
        const query = cloudStore.query.limit(50).orderBy('createdAt', 'DESCENDING').where('owner', 'EQUAL', user.user?.id);

        watchableCollection = documentsCollection.watch(query, ({ collection: data }: { collection: Document[] }) => {
          console.log('Documents updated:', data);

          const listItems: IListItem[] = (data ?? []).map(doc => ({
            id: doc._id,
            name: doc.title,
            size: doc.meta?.size || 0,
            timestamp: {
              modifiedAt: (doc.updatedAt),
              createdAt: (doc.createdAt),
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

          setDocuments(listItems);
          setIsLoading(false);
        });

        console.log('Started watching documents collection');
      } catch (error) {
        console.error('Failed to watch documents:', error);
        setIsLoading(false);
      }
    };

    startWatching();

    return () => {
      if (watchableCollection) {
        console.log('Cleaning up document watcher');
        // CloudStore watch returns a watchable collection that can be stopped
        if (typeof watchableCollection.stop === 'function') {
          watchableCollection.stop();
        }
      }
    };
  }, [cloudStore]);

  return {
    documents,
    isLoading,
  };
}