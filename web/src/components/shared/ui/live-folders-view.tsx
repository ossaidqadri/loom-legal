import { useStore } from "@nanostores/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreateFolderDialog } from "@/components/ui/confirmation-dialog";
import { useCloudStore } from "@/hooks/use-cloudstore";
import { useFolders } from "@/hooks/use-folders";
import { showToast } from "@/lib/toast";
import { $auth } from "@/state/auth";
import { FoldersView } from "./folders-view";

interface LiveListViewProps {
  headlineText?: string;
  showHeadline?: boolean;
  defaultSortField?: "name" | "modified" | "size" | "created";
  collapsible?: boolean;
  parent?: string; // parent-folder.id
  sortable?: boolean;
  mode?: "recent-folders" | "folder-contents";
}

export function LiveFoldersView({
  headlineText = "Quick Access",
  parent,
  showHeadline = true,
  defaultSortField = "modified",
  collapsible = true,
  sortable = true,
  mode = "folder-contents",
}: LiveListViewProps) {
  const { folders, isLoading } = useFolders(parent, mode);
  const { createFolder } = useCloudStore();
  const { user } = useStore($auth);
  const [showCreateFolderDialog, setShowCreateFolderDialog] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const router = useRouter();

  const handleCreateFolder = () => {
    if (!user) return;
    setShowCreateFolderDialog(true);
  };

  const handleCreateFolderConfirm = async (name: string, category: string) => {
    if (!user) return;

    setIsCreating(true);
    try {
      const parentFolder = parent || user.id;
      const folderId = await createFolder({
        folderId: parentFolder,
        name,
        category,
      });

      if (folderId) {
        setShowCreateFolderDialog(false);
        showToast.success(
          "Folder created",
          `"${name}" has been created successfully`,
        );
        // Navigate to the newly created folder
        router.push(`/folder/${folderId}`);
      } else {
        showToast.error(
          "Failed to create folder",
          "Please check your connection and try again",
        );
      }
    } catch (error) {
      showToast.error(
        "Failed to create folder",
        "An unexpected error occurred",
      );
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <>
      <FoldersView
        headlineText={headlineText}
        folders={folders}
        onFolderOpen={(folder) => {
          router.push(`/folder/${folder.id}`);
        }}
        onCreateFolder={handleCreateFolder}
        showHeadline={showHeadline}
        isLoading={isLoading}
        enableContextMenu={true}
        enableDropdownMenu={true}
        enableRename={true}
        enableShare={true}
        enableCopy={false}
        enableDownload={false}
        enableDelete={true}
      />
      <CreateFolderDialog
        open={showCreateFolderDialog}
        onOpenChange={setShowCreateFolderDialog}
        onConfirm={handleCreateFolderConfirm}
        isLoading={isCreating}
      />
    </>
  );
}
