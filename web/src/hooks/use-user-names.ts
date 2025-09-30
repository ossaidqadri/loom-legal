import { useEffect, useState, useCallback } from 'react';
import cloudStore from '@/lib/cloudstore';
import { useStore } from '@nanostores/react';
import { $auth } from '@/state/auth';

interface UserData {
  id: string;
  displayName?: string | null;
  email?: string | null;
}

export function useUserNames() {
  const [userCache, setUserCache] = useState<Map<string, UserData>>(new Map());
  const { user: currentUser } = useStore($auth);

  useEffect(() => {
    if (!cloudStore || !currentUser) return;

    let watcher: any = null;

    const startWatching = async () => {
      try {
        const usersCollection = cloudStore.collection('users');
        const query = cloudStore.query.limit(1000);

        watcher = usersCollection.watch(query, ({ collection: users }: { collection: UserData[] }) => {
          const newCache = new Map<string, UserData>();

          users?.forEach(user => {
            if (user.id) {
              newCache.set(user.id, user);
              // Also cache by email for lookups
              if (user.email) {
                newCache.set(user.email, user);
              }
            }
          });

          setUserCache(newCache);
          console.log('[useUserNames] Cached', newCache.size, 'users');
        });
      } catch (error) {
        console.error('[useUserNames] Failed to watch users:', error);
      }
    };

    startWatching();

    return () => {
      if (watcher && typeof watcher.stop === 'function') {
        watcher.stop();
      }
    };
  }, [cloudStore, currentUser]);

  const getUserName = useCallback((userId: string | undefined | null, fallbackToId = true): string => {
    if (!userId) return 'Unknown';

    // Check if it's the current user
    if (currentUser && userId === currentUser.id) {
      return 'me';
    }

    // Look up in cache
    const userData = userCache.get(userId);

    if (userData?.displayName) {
      return userData.displayName;
    }

    if (userData?.email) {
      return userData.email;
    }

    // Fallback to userId (email or ID) if not in cache
    return fallbackToId ? userId : 'Unknown';
  }, [userCache, currentUser]);

  const getUserInitials = useCallback((userId: string | undefined | null): string => {
    if (!userId) return 'U';

    if (currentUser && userId === currentUser.id) {
      return 'me';
    }

    const userData = userCache.get(userId);

    if (userData?.displayName) {
      return userData.displayName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }

    if (userData?.email) {
      return userData.email.charAt(0).toUpperCase();
    }

    // Fallback to first char of userId
    return userId.charAt(0).toUpperCase();
  }, [userCache, currentUser]);

  return {
    getUserName,
    getUserInitials,
    isLoading: userCache.size === 0,
  };
}
