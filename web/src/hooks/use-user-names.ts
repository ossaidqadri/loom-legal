import { useStore } from "@nanostores/react";
import type { Document } from "@shared-types";
import { useCallback, useEffect, useState } from "react";
import { API_CONFIG, getAuthHeaders } from "@/lib/api-config";
import cloudStore from "@/lib/cloudstore";
import { $auth } from "@/state/auth";

interface UserData {
  id: string;
  displayName?: string | null;
  email?: string | null;
}

export function useUserNames() {
  const [userCache, setUserCache] = useState<Map<string, UserData>>(new Map());
  const [fetchingUsers, setFetchingUsers] = useState<Set<string>>(new Set());
  const { user: currentUser } = useStore($auth);

  useEffect(() => {
    if (!cloudStore || !currentUser) return;

    let watcher: any = null;

    const processDocuments = (docs: Document[]) => {
      const newCache = new Map<string, UserData>();

      // Add current user to cache
      if (currentUser) {
        newCache.set(currentUser.id, {
          id: currentUser.id,
          displayName: currentUser.displayName,
          email: currentUser.email,
        });
      }

      // Extract user info from document sharing metadata
      docs?.forEach((doc) => {
        // Add owner with metadata if available
        if (doc.owner && !newCache.has(doc.owner)) {
          newCache.set(doc.owner, {
            id: doc.owner,
            displayName: doc.ownerMetadata?.displayName || null,
            email: doc.ownerMetadata?.email || null,
          });
        }

        // Add shared users (they have displayName and email)
        doc.sharing?.sharedWith?.forEach((shared) => {
          if (shared.userId && !newCache.has(shared.userId)) {
            newCache.set(shared.userId, {
              id: shared.userId,
              displayName: shared.displayName || null,
              email: shared.email,
            });
          }
          // Also cache by email
          if (shared.email && !newCache.has(shared.email)) {
            newCache.set(shared.email, {
              id: shared.userId || shared.email,
              displayName: shared.displayName || null,
              email: shared.email,
            });
          }
        });
      });

      setUserCache(newCache);
      console.log(
        "[useUserNames] Cached",
        newCache.size,
        "users from documents",
      );
    };

    const startWatching = async () => {
      try {
        const documentsCollection = cloudStore.collection("documents");
        const query = cloudStore.query.limit(1000);

        // Fetch initial documents immediately to populate cache
        const initialDocs = (await documentsCollection.get(
          query,
        )) as Document[];
        processDocuments(initialDocs);

        // Then watch for changes
        watcher = documentsCollection.watch(
          query,
          ({ collection: docs }: { collection: Document[] }) => {
            processDocuments(docs);
          },
        );
      } catch (error) {
        console.error("[useUserNames] Failed to load documents:", error);
      }
    };

    startWatching();

    return () => {
      if (watcher && typeof watcher.stop === "function") {
        watcher.stop();
      }
    };
  }, [currentUser]);

  // Fetch user from API (silently fails if backend is not available)
  const fetchUserFromAPI = useCallback(
    async (userId: string) => {
      if (fetchingUsers.has(userId)) return; // Already fetching

      setFetchingUsers((prev) => new Set(prev).add(userId));

      try {
        const response = await fetch(
          `${API_CONFIG.BACKEND.BASE_URL}${API_CONFIG.BACKEND.ENDPOINTS.USERS}/${userId}`,
          {
            headers: getAuthHeaders(),
          },
        );

        if (response.ok) {
          const data = await response.json();
          const user = data.data || data;

          const userData: UserData = {
            id: userId,
            displayName: user.displayName || user.name || null,
            email: user.email || null,
          };

          setUserCache((prev) => {
            const newCache = new Map(prev);
            newCache.set(userId, userData);
            if (user.email) {
              newCache.set(user.email, userData);
            }
            return newCache;
          });

          console.log(
            "[useUserNames] Fetched user from API:",
            userId,
            userData,
          );
        }
      } catch (_error) {
        // Silently fail - backend API may not be available
        // This is expected behavior when using CloudStore without a backend
      } finally {
        setFetchingUsers((prev) => {
          const newSet = new Set(prev);
          newSet.delete(userId);
          return newSet;
        });
      }
    },
    [fetchingUsers],
  );

  const getUserName = useCallback(
    (userId: string | undefined | null, fallbackToId = true): string => {
      if (!userId) return "Unknown";

      // Check if it's the current user
      if (currentUser && userId === currentUser.id) {
        return "me";
      }

      // Look up in cache
      const userData = userCache.get(userId);

      if (userData?.displayName) {
        return userData.displayName;
      }

      if (userData?.email) {
        return userData.email;
      }

      // If not in cache and not already fetching, fetch from API
      if (!userCache.has(userId) && !fetchingUsers.has(userId)) {
        console.log(
          "[useUserNames] User not found in cache, fetching from API:",
          userId,
        );
        fetchUserFromAPI(userId);
      }

      // Fallback - if userId looks like an email, show it; otherwise show generic text
      if (fallbackToId && userId.includes("@")) {
        return userId; // It's likely an email
      }

      return "Unknown User";
    },
    [userCache, currentUser, fetchingUsers, fetchUserFromAPI],
  );

  const getUserInitials = useCallback(
    (userId: string | undefined | null): string => {
      if (!userId) return "U";

      if (currentUser && userId === currentUser.id) {
        return "me";
      }

      const userData = userCache.get(userId);

      if (userData?.displayName) {
        return userData.displayName
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);
      }

      if (userData?.email) {
        return userData.email.charAt(0).toUpperCase();
      }

      // Fallback - if userId looks like an email, use first char; otherwise use 'U'
      if (userId.includes("@")) {
        return userId.charAt(0).toUpperCase();
      }

      return "U";
    },
    [userCache, currentUser],
  );

  return {
    getUserName,
    getUserInitials,
    isLoading: userCache.size === 0,
  };
}
