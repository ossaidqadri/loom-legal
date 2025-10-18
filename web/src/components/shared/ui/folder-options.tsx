import type { Document } from "@shared-types";
import { MoreVertical, Palette, Settings, Share, Users } from "lucide-react";
import { useState } from "react";
import { ShareDialog } from "@/components/editor/share-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import cloudStore from "@/lib/cloudstore";

interface FolderOptionsProps {
  folderId?: string;
}

export function FolderOptions({ folderId }: FolderOptionsProps) {
  const [shareDialog, setShareDialog] = useState<{
    open: boolean;
    document?: Document;
  }>({ open: false });
  const [isLoading, setIsLoading] = useState(false);

  const handleShare = async () => {
    if (!folderId) return;

    setIsLoading(true);
    try {
      const foldersCollection = cloudStore.collection("folders");
      const query = cloudStore.query.where("id", "EQUAL", folderId).limit(1);
      const result = await foldersCollection.get(query);

      if (result && result.length > 0) {
        const folderAsDoc: Document = {
          _id: result[0].id,
          title: result[0].name,
          owner: result[0].permissions.owner,
          sharing: {
            isShared:
              result[0].permissions.sharedWith &&
              result[0].permissions.sharedWith.length > 0,
            sharedWith: (result[0].permissions.sharedWith || []).map(
              (user: any) => ({
                userId: user.userId,
                email: user.email || "",
                displayName: user.displayName,
                access: user.access,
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
            canRead: result[0].permissions.canRead,
            canWrite: result[0].permissions.canWrite,
            canDelete: result[0].permissions.canDelete,
            canShare: true,
          },
          location: result[0].parents[0] || "",
          parents: result[0].parents,
          tags: result[0].tags,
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
          createdAt: result[0].timestamp.createdAt,
          updatedAt: result[0].timestamp.updatedAt,
          lastSaved: result[0].timestamp.updatedAt,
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

  const handleChangeCategory = () => {
    // TODO: Implement category change modal
    alert("Category change coming soon!");
  };

  const handleManageSharing = async () => {
    // Same as handleShare - opens the share dialog
    await handleShare();
  };

  const handleFolderSettings = () => {
    // TODO: Implement folder settings modal
    alert("Folder settings coming soon!");
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="backdrop-blur-sm py-4 inline-flex items-center justify-center duration-150 gap-2 whitespace-nowrap text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50 h-10 px-6 has-[>svg]:px-4 rounded-full border"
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

          <DropdownMenuItem onClick={handleFolderSettings}>
            <Settings className="mr-2 h-4 w-4" />
            Folder settings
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
    </>
  );
}
