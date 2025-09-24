import { useState, useEffect, useCallback } from 'react';
import { getCloudStore } from '@/lib/cloudstore';
import type QueryBuilder from '@kabeersnetwork/cloudstore/build/esm/classes/QueryBuilder';

export function useCollection(collectionName: string, query?: QueryBuilder | null) {
  const cloudStore = getCloudStore();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [collection, setCollection] = useState<any>(null);

  useEffect(() => {
    if (!cloudStore || !collectionName) return;

    try {
      const col = cloudStore.collection(collectionName);
      setCollection(col);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  }, [cloudStore, collectionName]);

  // Watch for real-time updates
  useEffect(() => {
    if (!collection || !query) return;

    let watchSubscription: any = null;

    const startWatch = async () => {
      try {
        setLoading(true);
        watchSubscription = collection.watch(query, (updateData: any) => {
          if (updateData.collection) {
            setData(updateData.collection);
          }
          setLoading(false);
          setError(null);
        });
      } catch (err: any) {
        setError(err.message);
        setLoading(false);
      }
    };

    startWatch();

    return () => {
      if (watchSubscription) {
        // Cleanup subscription if needed
      }
    };
  }, [collection, query]);

  // CRUD operations
  const insert = useCallback(async (document: any) => {
    if (!collection) throw new Error('Collection not initialized');

    try {
      setError(null);
      const result = await collection.insert(document);
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, [collection]);

  const update = useCallback(async (query: QueryBuilder, updateData: any) => {
    if (!collection) throw new Error('Collection not initialized');

    try {
      setError(null);
      const result = await collection.update(query, updateData);
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, [collection]);

  const remove = useCallback(async (query: QueryBuilder) => {
    if (!collection) throw new Error('Collection not initialized');

    try {
      setError(null);
      const result = await collection.remove(query);
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, [collection]);

  const get = useCallback(async (query: QueryBuilder) => {
    if (!collection) throw new Error('Collection not initialized');

    try {
      setError(null);
      const result = await collection.get(query);
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, [collection]);

  return {
    data,
    loading,
    error,
    collection,
    operations: {
      insert,
      update,
      remove,
      get
    }
  };
}