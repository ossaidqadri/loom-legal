import { useStore } from "@nanostores/react";
import { useMemo } from "react";
import { $collections } from "@/state/collections";

interface FileCounts {
  [folderId: string]: number;
}

export function useFolderFileCounts() {
  const collections = useStore($collections);
  const documents = collections?.documents || [];

  // Calculate file counts per folder
  const fileCounts = useMemo(() => {
    const counts: FileCounts = {};

    if (documents && Array.isArray(documents)) {
      documents.forEach((doc) => {
        const parentFolder = doc.parents?.at(-1) || doc.location;
        if (parentFolder) {
          counts[parentFolder] = (counts[parentFolder] || 0) + 1;
        }
      });
    }

    return counts;
  }, [documents]);

  const getFileCount = (folderId: string): number => {
    return fileCounts[folderId] || 0;
  };

  return { getFileCount, fileCounts };
}
