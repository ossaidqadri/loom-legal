import { useEffect, useState, useMemo } from "react";
import cloudStore from "@/lib/cloudstore";
import { useStore } from "@nanostores/react";
import { $auth } from "@/state/auth";
import type { IFolderItem } from "@shared-types";
import { useFolderFileCounts } from "./use-folder-file-counts";

// Shared folders data hook to prevent multiple watchers
export function useSharedFolders() {
  const [rawFolders, setRawFolders] = useState<IFolderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useStore($auth);
  const { getFileCount } = useFolderFileCounts();

  useEffect(() => {
    if (!cloudStore || !user) {
      setIsLoading(false);
      return;
    }

    let watchableCollection: any = null;

    const startWatching = () => {
      try {
        const foldersCollection = cloudStore.collection("folders");
        const query = cloudStore.query
          .limit(100)
          .orderBy("timestamp.createdAt", "DESCENDING")
          .where("permissions.owner", "EQUAL", user.id);

        watchableCollection = foldersCollection.watch(
          query,
          ({ collection: data }: { collection: IFolderItem[] }) => {
            setRawFolders(data || []);
            setIsLoading(false);
          },
        );
      } catch (error) {
        console.error("Failed to watch shared folders:", error);
        setIsLoading(false);
      }
    };

    startWatching();

    return () => {
      if (
        watchableCollection &&
        typeof watchableCollection.stop === "function"
      ) {
        watchableCollection.stop();
      }
    };
  }, [cloudStore, user]);

  // Memoized folders with updated file counts
  const folders = useMemo(() => {
    return rawFolders.map((folder) => ({
      ...folder,
      meta: {
        ...folder.meta,
        fileCount: getFileCount(folder.id),
      },
    }));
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
