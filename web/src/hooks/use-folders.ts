import { useMemo } from "react";
import { useSharedFolders } from "./use-shared-folders";
import { useStore } from "@nanostores/react";
import { $auth } from "../state/auth";

export function useFolders(
  parent?: string,
  mode: "recent-folders" | "folder-contents" = "folder-contents",
) {
  const { folders, isLoading, getFoldersByParent, getRecentFolders } =
    useSharedFolders();
  const { user } = useStore($auth);

  const filteredFolders = useMemo(() => {
    if (mode === "recent-folders") {
      return getRecentFolders(50);
    } else {
      const rootFolder = user?.id;
      const targetFolder = parent || rootFolder;
      return getFoldersByParent(targetFolder);
    }
  }, [folders, mode, parent, user, getFoldersByParent, getRecentFolders]);

  return {
    folders: filteredFolders,
    isLoading,
  };
}
