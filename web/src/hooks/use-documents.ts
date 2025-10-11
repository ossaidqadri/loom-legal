import { useEffect, useState, useMemo } from "react";
import cloudStore from "@/lib/cloudstore";
import type { Document, IFolderItem } from "@shared-types";
import type { IListItem } from "@/components/shared/ui/list-view";
import { useStore } from "@nanostores/react";
import { $auth } from "../state/auth";
import { useSharedFolders } from "./use-shared-folders";
import { useSharedDocuments } from "./use-shared-documents";

export function useDocuments(
  parent?: string,
  mode:
    | "recent-files"
    | "folder-contents"
    | "shared-with-me" = "folder-contents",
) {
  const [documentsData, setDocumentsData] = useState<Document[]>([]);
  const user = useStore($auth);
  const [isLoading, setIsLoading] = useState(true);
  const { getFoldersByParent, folders: allFolders } = useSharedFolders();
  const { documents: sharedDocuments, isLoading: sharedLoading } =
    useSharedDocuments();

  // Combine documents and folders data
  const documents = useMemo(() => {
    // Handle shared-with-me mode
    if (mode === "shared-with-me") {
      const sharedItems: IListItem[] = sharedDocuments.map((doc) => ({
        id: doc._id,
        name: doc.title,
        location: doc.parents?.at(-1) || doc.location,
        parents: doc.parents || [],
        size: doc.meta?.size || 0,
        timestamp: {
          updatedAt: doc.updatedAt,
          createdAt: doc.createdAt,
        },
        owner: doc.owner,
        permissions: doc.permissions || {
          canRead: true,
          canWrite: false,
          canDelete: false,
        },
        itemType: "file" as const,
        meta: {
          type: doc.meta?.type || {
            mime: "application/json",
            extension: "json",
          },
          showPreview: false,
        },
        sharing: {
          isShared: doc.sharing?.isShared || false,
          sharedWith:
            doc.sharing?.sharedWith?.map((s) => ({
              id: s.userId || s.email,
              access: s.access === "signer" ? "editor" : s.access,
            })) || [],
        },
        tags: doc.tags || [],
      }));
      return sharedItems;
    }

    // Handle regular modes
    const documentItems: IListItem[] = documentsData.map((doc) => ({
      id: doc._id,
      name: doc.title,
      location: doc.parents?.at(-1) || doc.location,
      parents: doc.parents || [],
      size: doc.meta?.size || 0,
      timestamp: {
        updatedAt: doc.updatedAt,
        createdAt: doc.createdAt,
      },
      owner: doc.owner,
      permissions: doc.permissions || {
        canRead: true,
        canWrite: true,
        canDelete: true,
      },
      itemType: "file" as const,
      meta: {
        type: doc.meta?.type || { mime: "application/json", extension: "json" },
        showPreview: false,
      },
      sharing: {
        isShared: doc.sharing?.isShared || false,
        sharedWith:
          doc.sharing?.sharedWith?.map((s) => ({
            id: s.userId || s.email,
            access: s.access === "signer" ? "editor" : s.access,
          })) || [],
      },
      tags: doc.tags || [],
    }));

    // Use shared folders data
    const relevantFolders =
      mode === "folder-contents"
        ? getFoldersByParent(parent || user.user?.id)
        : [];
    const folderItems: IListItem[] = relevantFolders.map((folder) => ({
      id: folder.id,
      name: folder.name,
      location: folder.parents?.at(-1) || "",
      parents: folder.parents || [],
      size: 0,
      category: folder.category,
      timestamp: {
        updatedAt: new Date(folder.timestamp.updatedAt),
        createdAt: new Date(folder.timestamp.createdAt),
      },
      owner: folder.permissions.owner,
      permissions: {
        canRead: folder.permissions.canRead,
        canWrite: folder.permissions.canWrite,
        canDelete: folder.permissions.canDelete,
      },
      itemType: "folder" as const,
      meta: {
        type: { mime: "folder", extension: "" },
        showPreview: false,
        fileCount: folder.meta?.fileCount || 0,
      },
      sharing: {
        isShared: (folder.permissions.sharedWith || []).length > 0,
        sharedWith: (folder.permissions.sharedWith || []).map((sw) => ({
          id: sw.id,
          access: sw.access === "admin" ? "editor" : sw.access,
        })),
      },
      tags: folder.tags || [],
    }));

    return [...folderItems, ...documentItems];
  }, [
    documentsData,
    allFolders,
    mode,
    parent,
    user,
    getFoldersByParent,
    sharedDocuments,
  ]);

  useEffect(() => {
    // Skip watching if in shared-with-me mode (handled by useSharedDocuments)
    if (mode === "shared-with-me") {
      setIsLoading(sharedLoading);
      return;
    }

    if (!cloudStore || !user.user?.id) {
      return;
    }

    setIsLoading(true);
    let documentsWatcher: any = null;

    const startWatching = () => {
      try {
        const documentsCollection = cloudStore.collection("documents");

        let documentsQuery = cloudStore.query
          .limit(50)
          .orderBy("createdAt", "DESCENDING")
          .where("owner", "EQUAL", user.user?.id);

        if (mode === "recent-files") {
          // For recent files, don't filter by parent - show all recent documents only
        } else {
          // For folder contents, filter by parent folder
          const rootFolder = user.user?.id;
          const targetFolder = parent || rootFolder;
          if (targetFolder) {
            documentsQuery = documentsQuery.where(
              "parents",
              "ARRAY.ELEMENT_AT",
              { index: -1, value: targetFolder },
            );
          }
        }

        // Watch documents only
        documentsWatcher = documentsCollection.watch(
          documentsQuery,
          ({ collection: data }: { collection: Document[] }) => {
            setDocumentsData(data || []);
            setIsLoading(false);
          },
        );
      } catch (error) {
        console.error("Failed to watch collections:", error);
        setIsLoading(false);
      }
    };

    startWatching();

    return () => {
      if (documentsWatcher && typeof documentsWatcher.stop === "function") {
        documentsWatcher.stop();
      }
    };
  }, [cloudStore, parent, mode, user, sharedLoading]);

  return {
    documents,
    isLoading: mode === "shared-with-me" ? sharedLoading : isLoading,
  };
}
