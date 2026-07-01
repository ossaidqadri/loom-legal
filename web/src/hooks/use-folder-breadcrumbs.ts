import { useStore } from "@nanostores/react";
import type { IFolderItem } from "@shared-types";
import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getFolder } from "@/lib/firestore-service";
import { $auth } from "@/state/auth";
import { $collections } from "@/state/collections";

interface BreadcrumbItem {
  id: string;
  name: string;
}

export function useFolderBreadcrumbs(folderId?: string) {
  const authState = useStore($auth);
  const collections = useStore($collections);
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!folderId || !authState.user) {
      setIsLoading(!authState.isLoading);
      return;
    }

    // Find the current folder in the global collection
    const currentFolder = collections?.folders?.find((f) => f.id === folderId);

    if (currentFolder) {
      const folderMap = new Map(
        collections?.folders?.map((f) => [f.id, f]) || [],
      );

      const breadcrumbChain: BreadcrumbItem[] = [];

      // Start with "Vault" (root)
      breadcrumbChain.push({ id: authState.user.id, name: "Vault" });

      // Build chain from parents (excluding root user id)
      if (currentFolder.parents && currentFolder.parents.length > 0) {
        for (const parentId of currentFolder.parents) {
          if (parentId !== authState.user.id) {
            const parentFolder = folderMap.get(parentId);
            if (parentFolder) {
              breadcrumbChain.push({
                id: parentFolder.id,
                name: parentFolder.name,
              });
            }
          }
        }
      }

      // Add current folder
      breadcrumbChain.push({
        id: currentFolder.id,
        name: currentFolder.name,
      });

      setBreadcrumbs(breadcrumbChain);
      setIsLoading(false);
    } else {
      // If folder not in global collection, fetch it individually
      fetchFolderBreadcrumbs(folderId, authState.user.id);
    }
  }, [folderId, authState.user, authState.isLoading, collections]);

  const fetchFolderBreadcrumbs = async (folderId: string, userId: string) => {
    try {
      setIsLoading(true);

      const currentFolder = await getFolder(folderId);

      if (!currentFolder) {
        setBreadcrumbs([]);
        setIsLoading(false);
        return;
      }

      const allFolderIds = [folderId, ...(currentFolder.parents || [])];

      // Fetch related folders to build breadcrumbs
      const foldersRef = collection(db, "folders");
      const foldersQuery = query(foldersRef, where("id", "in", allFolderIds));
      const relatedSnap = await getDocs(foldersQuery);
      const folderMap = new Map(relatedSnap.docs.map((d) => [d.id, d.data() as IFolderItem]));

      const breadcrumbChain: BreadcrumbItem[] = [];

      // Start with "Vault" (root)
      breadcrumbChain.push({ id: userId, name: "Vault" });

      // Build chain from parents (excluding root user id)
      if (currentFolder.parents && currentFolder.parents.length > 0) {
        for (const parentId of currentFolder.parents) {
          if (parentId !== userId) {
            const parentFolder = folderMap.get(parentId);
            if (parentFolder) {
              breadcrumbChain.push({
                id: parentFolder.id,
                name: parentFolder.name,
              });
            }
          }
        }
      }

      // Add current folder
      breadcrumbChain.push({
        id: currentFolder.id,
        name: currentFolder.name,
      });

      setBreadcrumbs(breadcrumbChain);
      setIsLoading(false);
    } catch (error) {
      console.error("Failed to fetch folder breadcrumbs:", error);
      setBreadcrumbs([]);
      setIsLoading(false);
    }
  };

  return {
    breadcrumbs,
    isLoading,
  };
}
