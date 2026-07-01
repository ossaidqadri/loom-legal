import type { Document } from "@shared-types";
import { MoreVertical, Palette, Share, Users } from "lucide-react";
import { useState } from "react";
import { ShareDialog } from "@/components/editor/share-dialog";
import { Button } from "@/components/ui/button";
import { ChangeCategoryDialog } from "@/components/ui/confirmation-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCloudStore } from "@/hooks/use-cloudstore";
import { getFolder } from "@/lib/firestore-service";
import { showToast } from "@/lib/toast";

interface FolderOptionsProps {
  folderId?: string;
}

export function FolderOptions({ folderId }: FolderOptionsProps) {
  const { updateFolder } = useCloudStore();
  const [shareDialog, setShareDialog] = useState<{
    open: boolean;
    document?: Document;
  }>({ open: false });
  const [categoryDialog, setCategoryDialog] = useState<{
    open: boolean;
    currentCategory?: string;
  }>({ open: false });
  const [isLoading, setIsLoading] = useState(false);
  const [isCategoryLoading, setIsCategoryLoading] = useState(false);

  const handleShare = async () => {
    if (!folderId) return;

    setIsLoading(true);
    try {
      const folder = await getFolder(folderId);

      if (folder) {
        const folderAsDoc: Document = {
          _id: folder.id,
          title: folder.name,
          owner: folder.permissions.owner,
          sharing: {
            isShared: !!(
              folder.permissions.sharedWith &&
              folder.permissions.sharedWith.length > 0
            ),
            sharedWith: ((folder.permissions.sharedWith || []) as any[]).map(
              (user: any) => ({
                userId: user.userId,
                email: user.email || "",
                displayName: user.displayName,
                access: (user.access === "admin" ? "editor" : user.access) as
                  | "viewer"
                  | "editor"
                  | "signer"
                  | "owner",
                status: "active",
                invitedAt: user.addedAt,
              }),
            ),
            settings: {
              allowEditorsShare: true,
              editorsCanDownload: true,
              viewersCanDownload: true,
            },
          },
          permissions: {
            canRead: folder.permissions.canRead,
            canWrite: folder.permissions.canWrite,
            canDelete: folder.permissions.canDelete,
            canShare: true,
          },
          location: folder.parents?.[0] || "",
          parents: folder.parents,
          tags: folder.tags,
          pages: [],
          currentPage: 0,
          wordCount: 0,
          meta: {
            type: { mime: "folder", extension: "folder" },
            size: 0,
          },
          pageSettings: {
            pageSize: "Letter",
            orientation: "portrait",
            marginTop: 72,
            marginBottom: 72,
            marginLeft: 72,
            marginRight: 72,
          },
          createdAt: new Date(folder.timestamp?.createdAt).toISOString(),
          updatedAt: new Date(folder.timestamp?.updatedAt).toISOString(),
          lastSaved: new Date(folder.timestamp?.updatedAt).toISOString(),
        };
        setShareDialog({ open: true, document: folderAsDoc });
      } else {
        alert("Failed to load folder");
      }
    } catch (error) {
      alert("Failed to load folder");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangeCategory = async () => {
    if (!folderId) return;

    try {
      const folder = await getFolder(folderId);

      if (folder) {
        setCategoryDialog({
          open: true,
          currentCategory: folder.category || "legal",
        });
      } else {
        showToast.error(
          "Failed to load folder",
          "Could not retrieve folder information",
        );
      }
    } catch (error) {
      showToast.error(
        "Failed to load folder",
        "An error occurred while loading folder data",
      );
    }
  };

  const handleCategoryConfirm = async (newCategory: string) => {
    if (!folderId) return;

    setIsCategoryLoading(true);
    try {
      const success = await updateFolder(folderId, { category: newCategory });

      if (success) {
        showToast.success(
          "Category updated",
          "Folder category has been updated successfully",
        );
        setCategoryDialog({ open: false });
      } else {
        showToast.error("Failed to update category", "Please try again");
      }
    } catch (error) {
      showToast.error("Failed to update category", "An error occurred");
    } finally {
      setIsCategoryLoading(false);
    }
  };

  const handleManageSharing = async () => {
    // Same as handleShare - opens the share dialog
    await handleShare();
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="py-4 inline-flex items-center justify-center duration-150 gap-2 whitespace-nowrap text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50 h-10 px-6 has-[>svg]:px-4 rounded-full border"
          >
            <MoreVertical className="w-4 h-4" />
            <span className="hidden sm:inline">Options</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={handleShare}>
            <Share className="mr-2 h-4 w-4" />
            Share folder
          </DropdownMenuItem>

          <DropdownMenuItem onClick={handleManageSharing}>
            <Users className="mr-2 h-4 w-4" />
            Manage sharing
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={handleChangeCategory}>
            <Palette className="mr-2 h-4 w-4" />
            Change category
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {shareDialog.document && (
        <ShareDialog
          open={shareDialog.open}
          onOpenChange={(open) => setShareDialog({ open })}
          document={shareDialog.document}
        />
      )}
      <ChangeCategoryDialog
        open={categoryDialog.open}
        onOpenChange={(open) => setCategoryDialog({ ...categoryDialog, open })}
        onConfirm={handleCategoryConfirm}
        currentCategory={categoryDialog.currentCategory}
        isLoading={isCategoryLoading}
      />
    </>
  );
}
