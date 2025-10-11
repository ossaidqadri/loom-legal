import { useEffect, useState, useMemo } from "react";
import cloudStore from "@/lib/cloudstore";
import { useStore } from "@nanostores/react";
import { $auth } from "@/state/auth";
import type { Document } from "@shared-types";

interface FileCounts {
  [folderId: string]: number;
}

export function useFolderFileCounts() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const { user } = useStore($auth);

  useEffect(() => {
    if (!cloudStore || !user) return;

    let watchableCollection: any = null;

    const startWatching = () => {
      try {
        const documentsCollection = cloudStore.collection("documents");
        const query = cloudStore.query.where("owner", "EQUAL", user.id);

        watchableCollection = documentsCollection.watch(
          query,
          ({ collection: data }: { collection: Document[] }) => {
            setDocuments(data || []);
          },
        );
      } catch (error) {
        console.error("Failed to watch documents for file counts:", error);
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

  // Calculate file counts per folder
  const fileCounts = useMemo(() => {
    const counts: FileCounts = {};

    documents.forEach((doc) => {
      const parentFolder = doc.parents?.at(-1) || doc.location;
      if (parentFolder) {
        counts[parentFolder] = (counts[parentFolder] || 0) + 1;
      }
    });

    return counts;
  }, [documents]);

  const getFileCount = (folderId: string): number => {
    return fileCounts[folderId] || 0;
  };

  return { getFileCount, fileCounts };
}
