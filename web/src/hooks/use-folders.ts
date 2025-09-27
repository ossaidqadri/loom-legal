import { useEffect, useState } from 'react';
import cloudStore from '@/lib/cloudstore';
import type { IFolderItem } from '@shared-types';
import { useStore } from '@nanostores/react';
import { $auth } from '../state/auth';

export function useFolders(parent?: string) {
  const [folders, setFolders] = useState<IFolderItem[]>([]);
  const user = useStore($auth);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!cloudStore) {
      setIsLoading(false);
      return;
    }

    let watchableCollection: any = null;

    const startWatching = () => {
      try {
        const documentsCollection = cloudStore?.collection('folders');
        let query = cloudStore.query.limit(50).orderBy('createdAt', 'DESCENDING').where('permissions.owner', 'EQUAL', user.user?.id);
        const rootFolder = user.user?.id;
        const targetFolder = parent || rootFolder;
        if (targetFolder) query = query.where('parents', 'ARRAY.ELEMENT_AT', { index: -1, value: targetFolder });

        watchableCollection = documentsCollection.watch(query, ({ collection: data }: { collection: IFolderItem[] }) => {
          console.log('Folders updated:', data);
          setFolders(data);
          setIsLoading(false);
        });

        console.log('Started watching folders collection');
      } catch (error) {
        console.error('Failed to watch folders:', error);
        setIsLoading(false);
      }
    };

    startWatching();

    return () => {
      if (watchableCollection) {
        console.log('Cleaning up folders watcher');
        // CloudStore watch returns a watchable collection that can be stopped
        if (typeof watchableCollection.stop === 'function') {
          watchableCollection.stop();
        }
      }
    };
  }, [cloudStore]);

  return {
    folders,
    isLoading,
  };
}