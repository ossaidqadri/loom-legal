import { useEffect, useState } from 'react';
import cloudStore from '@/lib/cloudstore';
import type { Document } from '@shared-types';
import { useStore } from '@nanostores/react';
import { $auth } from '../state/auth';

export function useSharedDocuments() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useStore($auth);

  useEffect(() => {
    if (!cloudStore || !user?.email) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    let watcher: any = null;

    const startWatching = () => {
      try {
        const documentsCollection = cloudStore.collection('documents');

        const query = cloudStore.query
          .where('sharing.isShared', 'EQUAL', true)
          //fix this issue find items shared w current user 
          .where('sharing.isShared', 'EQUAL', true)
          .orderBy('updatedAt', 'DESCENDING')
          .limit(100);

        watcher = documentsCollection.watch(query, ({ collection: data }: { collection: Document[] }) => {
          if (!user?.email) {
            setDocuments([]);
            setIsLoading(false);
            return;
          }

          const sharedWithMe = (data || []).filter(doc => {
            if (doc.owner === user.id) return false;

            return doc.sharing?.sharedWith?.some(
              shared => shared.userId === user.email || shared.userId === user.id
            );
          });

          console.log('[useSharedDocuments] Found shared documents:', sharedWithMe.length);
          setDocuments(sharedWithMe);
          setIsLoading(false);
        });

      } catch (error) {
        console.error('Failed to watch shared documents:', error);
        setIsLoading(false);
      }
    };

    startWatching();

    return () => {
      if (watcher && typeof watcher.stop === 'function') {
        watcher.stop();
      }
    };
  }, [cloudStore, user]);

  return {
    documents,
    isLoading,
  };
}