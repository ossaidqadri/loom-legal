import { useStore } from "@nanostores/react";
import { useEffect, useMemo, useState } from "react";
import { $auth } from "@/state/auth";
import { $collections } from "@/state/collections";
import { useFolderFileCounts } from "./use-folder-file-counts";

// Shared folders data hook - now reads from global state
export function useSharedFolders() {
  const { user } = useStore($auth);
  const collections = useStore($collections);
  const rawFolders = collections?.folders || [];
  const actualIsLoading = collections?.isLoading?.folders ?? true;
  const { getFileCount } = useFolderFileCounts();
  const [isLoading, setIsLoading] = useState(true);

  // Ensure minimum loading time for skeleton visibility
  useEffect(() => {
    if (!actualIsLoading) {
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setIsLoading(true);
    }
  }, [actualIsLoading]);

  // Memoized folders with updated file counts
  const folders = useMemo(() => {
    if (rawFolders && Array.isArray(rawFolders)) {
      return rawFolders.map((folder) => ({
        ...folder,
        meta: {
          ...folder.meta,
          fileCount: getFileCount(folder.id),
        },
      }));
    }
    return [];
  }, [rawFolders, getFileCount]);

  // Memoized location map for performance
  const locationMap = useMemo(() => {
    const map: { [id: string]: string } = {};
    if (user) {
      map[user.id] = "Vault";
      folders.forEach((folder) => {
        map[folder.id] = folder.name;
      });
    }
    return map;
  }, [folders, user]);

  const getLocationName = (locationId?: string): string => {
    if (!locationId) return "Unknown";
    return locationMap[locationId] || "Unknown";
  };

  // Filter folders by parent for specific use cases
  const getFoldersByParent = (parentId?: string) => {
    if (!parentId) return folders;
    return folders.filter((folder) => folder.parents?.includes(parentId));
  };

  // Get recent folders (all folders sorted by creation)
  const getRecentFolders = (limit?: number) => {
    return limit ? folders.slice(0, limit) : folders;
  };

  return {
    folders,
    isLoading,
    locationMap,
    getLocationName,
    getFoldersByParent,
    getRecentFolders,
  };
}
