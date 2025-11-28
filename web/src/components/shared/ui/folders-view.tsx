import type { Document, IFolderItem, IMenuAction } from "@shared-types";
import {
  ChevronDown,
  Copy,
  Download,
  Edit,
  EllipsisVertical,
  ExternalLink,
  FolderOpen,
  Plus as PlusIcon,
  Share,
  Trash,
} from "lucide-react";
import { Fragment, type ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShareDialog } from "@/components/editor/share-dialog";
import { PiInfo } from "react-icons/pi";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DeleteConfirmationDialog,
  RenameDialog,
} from "@/components/ui/confirmation-dialog";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useCloudStore } from "@/hooks/use-cloudstore";
import { useIsMobile } from "@/hooks/use-mobile";
import cloudStore from "@/lib/cloudstore";
import { FolderIcon } from "@/lib/folder-icons";
import { Button } from "../../ui/button";

// Folder-specific menu action interface
export interface IFolderMenuAction extends IMenuAction {
  onClick: (folder: IFolderItem) => void;
}

export interface IFolderViewProps {
  showHeadline?: boolean;
  headlineText?: string | ReactNode;
  initialFolderCount?: number;
  folders: IFolderItem[];
  openInNew?: boolean;
  isLoading?: boolean;
  onFolderOpen?: (folder: IFolderItem) => void;
  onCreateFolder?: () => void | Promise<void>;
  generateFolderUrl?: (folderName: string) => string;
  enableContextMenu?: boolean;
  enableDropdownMenu?: boolean;
  showViewMoreButton?: boolean;
  collapsible?: boolean;
  // Action enablers
  enableOpen?: boolean;
  enableOpenNewTab?: boolean;
  enableDetails?: boolean;
  enableRename?: boolean;
  enableShare?: boolean;
  enableCopy?: boolean;
  enableDownload?: boolean;
  enableDelete?: boolean;
}

export function FoldersView({
  showHeadline,
  headlineText,
  initialFolderCount = 3,
  folders,
  openInNew,
  isLoading,
  onFolderOpen,
  onCreateFolder,
  generateFolderUrl = (id: string) => `/folder/${id}`,
  enableContextMenu = true,
  enableDropdownMenu = true,
  showViewMoreButton = true,
  collapsible = true,
  enableOpen = true,
  enableOpenNewTab = true,
  enableDetails = true,
  enableRename = true,
  enableShare = true,
  enableCopy = true,
  enableDownload = true,
  enableDelete = true,
}: IFolderViewProps) {
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    folder?: IFolderItem;
    action?: IMenuAction;
  }>({ open: false });
  const [renameDialog, setRenameDialog] = useState<{
    open: boolean;
    folder?: IFolderItem;
  }>({ open: false });
  const [shareDialog, setShareDialog] = useState<{
    open: boolean;
    document?: Document;
  }>({ open: false });
  const [isProcessing, setIsProcessing] = useState<Set<string>>(new Set());
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [isOpen, setIsOpen] = useState(folders.length > 0);
  const [sheetOpen, setSheetOpen] = useState<{
    open: boolean;
    folder?: IFolderItem;
  }>({ open: false });
  const { deleteFolder, updateFolder, duplicateFolder } = useCloudStore();
  const router = useRouter();
  const isMobile = useIsMobile();

  // Auto-open when folders first load (only when going from 0 to >0)
  useEffect(() => {
    if (folders.length > 0 && !isOpen) {
      setIsOpen(true);
    }
  }, [folders.length]);

  const displayFolders = folders.slice(0, initialFolderCount);
  const hasMoreFolders = folders.length > initialFolderCount;

  // Define menu actions internally
  const menuActions: IFolderMenuAction[] = [
    ...(enableOpen
      ? [
          {
            id: "open",
            label: "Open",
            icon: ExternalLink,
            onClick: (folder: IFolderItem) => {
              handleFolderOpen(folder);
            },
          },
        ]
      : []),
    ...(enableOpenNewTab
      ? [
          {
            id: "openInNewTab",
            label: "Open in new tab",
            icon: ExternalLink,
            onClick: (folder: IFolderItem) => {
              window.open(generateFolderUrl(folder.id), "_blank");
            },
          },
        ]
      : []),
    ...(enableDetails
      ? [
          {
            id: "showDetails",
            label: "Show folder details",
            icon: PiInfo,
            onClick: (_folder: IFolderItem) => {
              // TODO: Implement folder details
            },
          },
        ]
      : []),
    ...(enableRename
      ? [
          {
            id: "rename",
            label: "Rename",
            icon: Edit,
            separator: "before" as const,
            onClick: (folder: IFolderItem) => {
              setRenameDialog({ open: true, folder });
            },
          },
        ]
      : []),
    ...(enableShare
      ? [
          {
            id: "share",
            label: "Share",
            icon: Share,
            onClick: async (folder: IFolderItem) => {
              setIsProcessing((prev) => new Set(prev).add(folder.id));
              try {
                const foldersCollection = cloudStore.collection("folders");
                const query = cloudStore.query
                  .where("id", "EQUAL", folder.id)
                  .limit(1);
                const result = await foldersCollection.get(query);

                if (result && result.length > 0) {
                  // Transform folder to document-like structure for ShareDialog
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
                setIsProcessing((prev) => {
                  const newSet = new Set(prev);
                  newSet.delete(folder.id);
                  return newSet;
                });
              }
            },
          },
        ]
      : []),
    ...(enableCopy
      ? [
          {
            id: "copy",
            label: "Make a copy",
            icon: Copy,
            onClick: async (folder: IFolderItem) => {
              setIsProcessing((prev) => new Set(prev).add(folder.id));
              try {
                const newId = await duplicateFolder(folder.id);

                if (newId) {
                  console.log("Folder copied successfully");
                } else {
                  alert(`Failed to copy ${folder.name}`);
                }
              } catch (error) {
                console.error("Copy error:", error);
                alert(`Failed to copy ${folder.name}`);
              } finally {
                setIsProcessing((prev) => {
                  const newSet = new Set(prev);
                  newSet.delete(folder.id);
                  return newSet;
                });
              }
            },
          },
        ]
      : []),
    ...(enableDownload
      ? [
          {
            id: "download",
            label: "Download",
            icon: Download,
            onClick: (folder: IFolderItem) => {
              window.open(`/api/folders/${folder.id}/download`, "_blank");
            },
          },
        ]
      : []),
    ...(enableDelete
      ? [
          {
            id: "delete",
            label: "Delete",
            icon: Trash,
            variant: "destructive" as const,
            separator: "before" as const,
            onClick: (folder: IFolderItem) => {
              setDeleteDialog({ open: true, folder });
            },
          },
        ]
      : []),
  ];

  const handleFolderOpen = (folder: IFolderItem, event?: React.MouseEvent) => {
    event?.preventDefault();
    event?.stopPropagation();

    if (onFolderOpen) {
      onFolderOpen(folder);
    } else {
      window.open(generateFolderUrl(folder.id), openInNew ? "_blank" : "_self");
    }
  };

  const handleMenuAction = (
    action: IFolderMenuAction,
    folder: IFolderItem,
    event?: React.MouseEvent,
  ) => {
    event?.preventDefault();
    event?.stopPropagation();

    if (action.variant === "destructive") {
      setDeleteDialog({ open: true, folder, action });
    } else {
      action.onClick(folder);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.folder) return;

    const folder = deleteDialog.folder;
    setIsProcessing((prev) => new Set(prev).add(folder.id));

    try {
      const success = await deleteFolder(folder.id);

      if (success) {
        console.log(`${folder.name} has been deleted`);
        setDeleteDialog({ open: false });
      } else {
        alert(`Failed to delete ${folder.name}`);
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert(`Failed to delete ${folder.name}`);
    } finally {
      setIsProcessing((prev) => {
        const newSet = new Set(prev);
        newSet.delete(folder.id);
        return newSet;
      });
    }
  };

  const handleRename = async (newName: string) => {
    if (!renameDialog.folder) return;

    const folder = renameDialog.folder;
    setIsProcessing((prev) => new Set(prev).add(folder.id));

    try {
      const success = await updateFolder(folder.id, { name: newName });

      if (success) {
        setRenameDialog({ open: false });
      } else {
        alert("Failed to rename folder");
      }
    } catch (error) {
      console.error("Rename error:", error);
      alert("Failed to rename folder");
    } finally {
      setIsProcessing((prev) => {
        const newSet = new Set(prev);
        newSet.delete(folder.id);
        return newSet;
      });
    }
  };

  const handleMenuClick = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleCreateFolder = async () => {
    if (!onCreateFolder) return;

    setIsCreatingFolder(true);
    try {
      await onCreateFolder();
    } catch (error) {
      console.error("Failed to create folder:", error);
    } finally {
      setIsCreatingFolder(false);
    }
  };

  const renderMenuItems = (
    folder: IFolderItem,
    isContextMenu: boolean = false,
  ) => {
    const MenuItemComponent = isContextMenu
      ? ContextMenuItem
      : DropdownMenuItem;
    const SeparatorComponent = isContextMenu
      ? ContextMenuSeparator
      : DropdownMenuSeparator;

    return menuActions.map((action, _index) => (
      <Fragment key={action.id}>
        {action.separator === "before" || action.separator === "both" ? (
          <SeparatorComponent />
        ) : null}
        <MenuItemComponent
          onClick={(e) => handleMenuAction(action, folder, e)}
          className={
            action.variant === "destructive"
              ? "text-destructive focus:text-destructive"
              : ""
          }
        >
          <action.icon className="mr-2 h-4 w-4" />
          {typeof action.label === "function"
            ? action.label(folder)
            : action.label}
        </MenuItemComponent>
        {action.separator === "after" || action.separator === "both" ? (
          <SeparatorComponent />
        ) : null}
      </Fragment>
    ));
  };

  const renderFolderItem = (folder: IFolderItem) => {
    const isFolderProcessing = isProcessing.has(folder.id);
    const folderElement = (
      <div
        aria-label={`Open folder ${folder.name} containing ${folder.meta.fileCount} files`}
        aria-describedby={`folder-${folder.id}-description`}
        className={`group cursor-pointer ${isFolderProcessing ? "opacity-50 pointer-events-none" : ""}`}
        onClick={(e) => handleFolderOpen(folder, e)}
      >
        <div className="flex items-center px-2 py-2 md:px-4 md:pr-1 md:p-2 border border-border space-between w-full rounded-md group-hover:rounded-2xl group-focus:rounded-2xl group-active:rounded-2xl transition-all group-hover:bg-muted dark:group-hover:bg-muted">
          <div className="mr-4">
            <FolderIcon
              folder={folder}
              className="w-6 h-6 "
              aria-hidden="true"
            />
          </div>
          <div className="w-full relative overflow-hidden">
            <h3 className="whitespace-nowrap text-ellipsis font-semibold">
              {folder.name}
            </h3>
            <p className="whitespace-nowrap text-ellipsis text-sm text-muted-foreground capitalize">
              {folder.category} · {folder.meta.fileCount} Files
            </p>
          </div>
          {enableDropdownMenu &&
            menuActions.length > 0 &&
            (isMobile ? (
              <Button
                variant="ghost"
                size="icon"
                className="flex rounded-full p-0 m-0"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSheetOpen({ open: true, folder });
                }}
              >
                <EllipsisVertical className="h-4 w-4" />
              </Button>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex rounded-full p-0 m-0"
                    size="icon"
                    onClick={handleMenuClick}
                  >
                    <EllipsisVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {renderMenuItems(folder, false)}
                </DropdownMenuContent>
              </DropdownMenu>
            ))}
        </div>
      </div>
    );

    if (enableContextMenu) {
      return (
        <ContextMenu key={folder.id}>
          <ContextMenuTrigger asChild>{folderElement}</ContextMenuTrigger>
          <ContextMenuContent>
            {renderMenuItems(folder, true)}
          </ContextMenuContent>
        </ContextMenu>
      );
    }

    return <div key={folder.id}>{folderElement}</div>;
  };

  const FolderSkeleton = () => (
    <div className="flex items-center px-2 py-2 md:px-4 md:pr-1 md:p-2 border border-border w-full rounded-md">
      <div className="mr-4">
        <Skeleton className="w-6 h-6 rounded bg-primary/20" />
      </div>
      <div className="w-full relative overflow-hidden">
        <Skeleton className="h-4 w-20 mb-1 rounded" />
        <Skeleton className="h-3 w-16 rounded" />
      </div>
    </div>
  );

  if (isLoading) {
    const loadingContent = (
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4">
        {Array.from({ length: initialFolderCount }, (_, i) => (
          <FolderSkeleton key={i} />
        ))}
      </div>
    );

    if (!collapsible) {
      return (
        <div>
          {/* Header with title - always visible during loading */}
          <div className="flex items-center justify-between mb-4">
            {showHeadline && (
              <h2 className="text-lg font-semibold">{headlineText}</h2>
            )}
            {showViewMoreButton && (
              <Skeleton className="h-8 w-20 rounded-full" />
            )}
          </div>

          {loadingContent}
        </div>
      );
    }

    return (
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        {showHeadline && (
          <div className="flex sticky top-2 z-[10] items-center justify-between mb-0">
            <div className="flex-1">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="gap-2 pl-0 backdrop-blur-sm -shadow-sm border"
                >
                  <h2 className="text-lg font-semibold">{headlineText}</h2>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </Button>
              </CollapsibleTrigger>
            </div>
            {showViewMoreButton && (
              <Skeleton className="h-8 w-20 rounded-full" />
            )}
          </div>
        )}
        <CollapsibleContent>{loadingContent}</CollapsibleContent>
      </Collapsible>
    );
  }

  if (!folders.length) {
    const emptyContent = (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="mb-6 p-4 rounded-2xl bg-muted dark:bg-muted/50">
          <FolderOpen className="w-12 h-12 " />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">
          No folders yet
        </h3>
        <p className="text-sm text-muted-foreground max-w-sm mb-6">
          Create your first folder to organize your documents
        </p>
        {onCreateFolder ? (
          <Button
            size="lg"
            onClick={handleCreateFolder}
            disabled={isCreatingFolder}
          >
            {isCreatingFolder ? "Creating..." : "Create Folder"}
          </Button>
        ) : (
          <Button asChild size="lg">
            <a href="/folder/new">Create Folder</a>
          </Button>
        )}
      </div>
    );

    if (!collapsible) {
      return (
        <div>
          {showHeadline && (
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{headlineText}</h2>
            </div>
          )}
          {emptyContent}
        </div>
      );
    }

    return (
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        {showHeadline && (
          <div className="flex sticky top-2 z-[10] items-center justify-between mb-0">
            <div className="flex-1">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="backdrop-blur-sm gap-2 pl-0 border"
                >
                  <h2 className="text-lg font-semibold">{headlineText}</h2>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </Button>
              </CollapsibleTrigger>
            </div>
          </div>
        )}
        <CollapsibleContent>{emptyContent}</CollapsibleContent>
      </Collapsible>
    );
  }

  // Find destructive action for delete dialog
  const _destructiveAction = deleteDialog.action;
  const hasDestructiveActions = enableDelete;

  const content = (
    <div className="mt-4">
      {/* Show display folders */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4">
        {displayFolders.map(renderFolderItem)}
      </div>
    </div>
  );

  if (!collapsible) {
    return (
      <Fragment>
        <div>
          {/* Header with title and action buttons */}
          <div className="flex items-center justify-between mb-4">
            {showHeadline && (
              <h2 className="text-lg font-semibold">{headlineText}</h2>
            )}
            <div className="flex items-center gap-2">
              {onCreateFolder && (
                <Button
                  variant="ghost"
                  size="sm"
                  className=" font-medium hover:text-teal-700 transition-colors rounded-full"
                  onClick={handleCreateFolder}
                  disabled={isCreatingFolder}
                >
                  <PlusIcon className="w-4 h-4 mr-1 " />
                  New Folder
                </Button>
              )}
              {showViewMoreButton && hasMoreFolders && (
                <Button
                  variant="ghost"
                  size="sm"
                  className=" font-medium hover:text-teal-700 transition-colors rounded-full"
                  onClick={() => router.push("/vault")}
                >
                  View More
                </Button>
              )}
            </div>
          </div>

          {content}
        </div>

        {hasDestructiveActions && (
          <DeleteConfirmationDialog
            open={deleteDialog.open}
            onOpenChange={(open) => setDeleteDialog({ open })}
            itemName={deleteDialog.folder?.name || ""}
            itemType="folder"
            onConfirm={handleDeleteConfirm}
            isLoading={
              deleteDialog.folder
                ? isProcessing.has(deleteDialog.folder.id)
                : false
            }
          />
        )}

        {enableRename && (
          <RenameDialog
            open={renameDialog.open}
            onOpenChange={(open) => setRenameDialog({ open })}
            itemName={renameDialog.folder?.name || ""}
            itemType="folder"
            onConfirm={handleRename}
            isLoading={
              renameDialog.folder
                ? isProcessing.has(renameDialog.folder.id)
                : false
            }
          />
        )}

        {enableShare && shareDialog.document && (
          <ShareDialog
            open={shareDialog.open}
            onOpenChange={(open) => setShareDialog({ open })}
            document={shareDialog.document}
          />
        )}

        <Sheet
          open={sheetOpen.open}
          onOpenChange={(open) => setSheetOpen({ open })}
        >
          <SheetContent
            side="bottom"
            className="bg-sidebar h-auto rounded-t-lg"
          >
            <SheetHeader>
              <SheetTitle>Actions for {sheetOpen.folder?.name}</SheetTitle>
            </SheetHeader>
            <div className="grid gap-2 py-4">
              {menuActions.map((action) => (
                <Button
                  key={action.id}
                  variant="ghost"
                  className={`justify-start ${action.variant === "destructive" ? "text-destructive" : ""}`}
                  onClick={(e) => {
                    if (sheetOpen.folder) {
                      setSheetOpen({ open: false });
                      handleMenuAction(action, sheetOpen.folder, e);
                    }
                  }}
                >
                  <action.icon className="mr-2 h-4 w-4" />
                  {typeof action.label === "function"
                    ? action.label(sheetOpen.folder!)
                    : action.label}
                </Button>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </Fragment>
    );
  }

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      {showHeadline && (
        <div className="flex sticky top-2 z-[10] items-center justify-between mb-0">
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              className="gap-2 pl-0 backdrop-blur-sm -shadow-sm border"
            >
              <h2 className="text-lg font-semibold">{headlineText}</h2>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            </Button>
          </CollapsibleTrigger>
          <div className="flex items-center gap-2">
            {onCreateFolder && (
              <Button
                variant="ghost"
                size="sm"
                className=" font-medium hover:text-teal-700 transition-colors rounded-full"
                onClick={handleCreateFolder}
                disabled={isCreatingFolder}
              >
                <PlusIcon className="w-4 h-4 mr-1 " />
                New Folder
              </Button>
            )}
            {showViewMoreButton && hasMoreFolders && (
              <Button
                variant="ghost"
                size="sm"
                className=" font-medium hover:text-teal-700 transition-colors rounded-full"
                onClick={() => router.push("/vault")}
              >
                View More
              </Button>
            )}
          </div>
        </div>
      )}
      <CollapsibleContent>{content}</CollapsibleContent>

      {hasDestructiveActions && (
        <DeleteConfirmationDialog
          open={deleteDialog.open}
          onOpenChange={(open) => setDeleteDialog({ open })}
          itemName={deleteDialog.folder?.name || ""}
          itemType="folder"
          onConfirm={handleDeleteConfirm}
          isLoading={
            deleteDialog.folder
              ? isProcessing.has(deleteDialog.folder.id)
              : false
          }
        />
      )}

      {enableRename && (
        <RenameDialog
          open={renameDialog.open}
          onOpenChange={(open) => setRenameDialog({ open })}
          itemName={renameDialog.folder?.name || ""}
          itemType="folder"
          onConfirm={handleRename}
          isLoading={
            renameDialog.folder
              ? isProcessing.has(renameDialog.folder.id)
              : false
          }
        />
      )}

      {enableShare && shareDialog.document && (
        <ShareDialog
          open={shareDialog.open}
          onOpenChange={(open) => setShareDialog({ open })}
          document={shareDialog.document}
        />
      )}

      <Sheet
        open={sheetOpen.open}
        onOpenChange={(open) => setSheetOpen({ open })}
      >
        <SheetContent side="bottom" className="bg-sidebar h-auto rounded-t-lg">
          <SheetHeader>
            <SheetTitle>Actions for {sheetOpen.folder?.name}</SheetTitle>
          </SheetHeader>
          <div className="grid gap-2 py-4">
            {menuActions.map((action) => (
              <Button
                key={action.id}
                variant="ghost"
                className={`justify-start ${action.variant === "destructive" ? "text-destructive" : ""}`}
                onClick={(e) => {
                  if (sheetOpen.folder) {
                    setSheetOpen({ open: false });
                    handleMenuAction(action, sheetOpen.folder, e);
                  }
                }}
              >
                <action.icon className="mr-2 h-4 w-4" />
                {typeof action.label === "function"
                  ? action.label(sheetOpen.folder!)
                  : action.label}
              </Button>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </Collapsible>
  );
}
