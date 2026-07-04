import { useStore } from "@nanostores/react";
import type {
  Document,
  IFileItem,
  IFolderItem,
  IMenuAction,
  SortDirection,
  SortField,
} from "@shared-types";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  Copy,
  Download,
  Edit,
  ExternalLink,
  FileText,
  Folder,
  Loader2,
  MoreVertical,
  Share,
  Trash,
  Users,
  X,
} from "lucide-react";
import React, {
  Fragment,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { PiFilePdf, PiFileText, PiInfo } from "react-icons/pi";
import { PAGE_SIZES, type PageSizeId } from "@/lib/page-config";
import { ShareDocumentDialog } from "@/components/share/share-document-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLocationNames } from "@/hooks/use-location-names";
import { useIsMobile } from "@/hooks/use-mobile";
import { useUserNames } from "@/hooks/use-user-names";
import { deleteDocument, deleteFolder, duplicateDocument, duplicateFolder, getDocument, updateDocument, updateFolder } from "@/lib/firestore-service";
import { FolderIcon } from "@/lib/folder-icons";
import { $auth } from "@/state/auth";
import { $settingsState } from "@/state/settings-dialog";
import { UserAvatar } from "../../ui/user-avatar";

export interface IListItem extends Omit<IFileItem, "meta"> {
  category?: string;
  meta?: {
    fileCount?: number;
    color?: string;
    icon?: string;
    showPreview?: boolean;
    preview?: any;
    type?: {
      mime: string;
      extension: string;
    };
  };
  itemType: "file" | "folder";
}

export interface IFileMenuAction extends IMenuAction {
  onClick: (item: IListItem) => void;
}

export type { SortDirection, SortField } from "@shared-types";

export interface IListViewProps {
  showHeadline?: boolean;
  headlineText?: string | ReactNode;
  items: IListItem[];
  isLoading?: boolean;
  mode?: "recent-files" | "folder-contents" | "shared-with-me";
  parent?: string;
  enableContextMenu?: boolean;
  enableDropdownMenu?: boolean;
  collapsible?: boolean;
  enableOpen?: boolean;
  enableOpenNewTab?: boolean;
  enableDetails?: boolean;
  enableRename?: boolean;
  enableShare?: boolean;
  enableCopy?: boolean;
  enableDownload?: boolean;
  enableDelete?: boolean;
  enableSorting?: boolean;
  defaultSortField?: SortField;
  defaultSortDirection?: SortDirection;
  enableBulkSelection?: boolean;
  /** Pagination — show "Load More" when hasMore is true */
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
}

function getFileIcon(fileName: string) {
  if (!fileName) return PiFileText;
  const extension = fileName.split(".").pop()?.toLowerCase();
  switch (extension) {
    case "pdf":
      return PiFilePdf;
    case "doc":
    case "docx":
      return PiFileText;
    default:
      return PiFileText;
  }
}

export const ListView = React.memo(function ListView({
  showHeadline,
  headlineText,
  items,
  isLoading,
  mode = "folder-contents",
  parent,
  enableContextMenu = true,
  enableDropdownMenu = true,
  collapsible = true,
  enableOpen = true,
  enableOpenNewTab = true,
  enableDetails = true,
  enableRename = true,
  enableShare = true,
  enableCopy = true,
  enableDownload = true,
  enableDelete = true,
  enableSorting = true,
  defaultSortField = "name",
  defaultSortDirection = "asc",
  enableBulkSelection = false,
  hasMore,
  isLoadingMore = false,
  onLoadMore,
}: IListViewProps) {
  const { user } = useStore($auth);
  const settings = useStore($settingsState);
  const { getUserName } = useUserNames();
  const [isOpen, setIsOpen] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    item?: IListItem;
    isBulk?: boolean;
  }>({ open: false });
  const [renameDialog, setRenameDialog] = useState<{
    open: boolean;
    item?: IListItem;
  }>({ open: false });
  const [sheetOpen, setSheetOpen] = useState<{
    open: boolean;
    item?: IListItem;
  }>({ open: false });
  const [shareDialog, setShareDialog] = useState<{
    open: boolean;
    document?: Document;
  }>({ open: false });
  const [openDropdowns, setOpenDropdowns] = useState<Set<string>>(new Set());
  const router = useRouter();
  const toggleDropdown = useCallback((itemId: string, open: boolean) => {
    setOpenDropdowns((prev) => {
      const newSet = new Set(prev);
      if (open) newSet.add(itemId);
      else newSet.delete(itemId);
      return newSet;
    });
  }, []);

  const [sortField, setSortField] = useState<SortField>(defaultSortField);
  const [sortDirection, setSortDirection] =
    useState<SortDirection>(defaultSortDirection);
  const [isProcessing, setIsProcessing] = useState<Set<string>>(new Set());
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const isMobile = useIsMobile();
  const { getLocationName } = useLocationNames();

  useEffect(() => {
    if (selectedItems.size > 0) {
      const validIds = new Set(items.map((item) => item.id));
      setSelectedItems((prev) => {
        const filtered = new Set([...prev].filter((id) => validIds.has(id)));
        return filtered.size === prev.size ? prev : filtered;
      });
    }
  }, [items]);

  const menuActions: IMenuAction[] = useMemo(
    () => [
      ...(enableOpen
        ? [
            {
              id: "open",
              label: "Open",
              icon: ExternalLink,
              onClick: (item: IListItem) => {
                router.push(
                  item.itemType === "folder"
                    ? `/folder/${item.id}`
                    : `/document/${item.id}`,
                );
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
              onClick: (item: IListItem) => {
                window.open(
                  item.itemType === "folder"
                    ? `/folder/${item.id}`
                    : `/document/${item.id}`,
                  "_blank",
                );
              },
            },
          ]
        : []),
      ...(enableDetails
        ? [
            {
              id: "showDetails",
              label: (item: any) =>
                item?.itemType === "folder"
                  ? "Show folder details"
                  : "Show details",
              icon: PiInfo,
              onClick: () => {},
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
              onClick: (item: IListItem) =>
                setRenameDialog({ open: true, item }),
            },
          ]
        : []),
      ...(enableShare
        ? [
            {
              id: "share",
              label: "Share",
              icon: Share,
              onClick: async (item: IListItem) => {
                setIsProcessing((p) => new Set(p).add(item.id));
                try {
                  if (item.itemType === "folder") {
                    const success = await updateFolder(item.id, {
                      // @ts-ignore
                      permissions: {
                        ...item.permissions,
                        sharedWith: [{ id: "public", access: "viewer" }],
                      },
                    });
                    if (success && navigator.clipboard) {
                      await navigator.clipboard.writeText(
                        `${window.location.origin}/folder/${item.id}/share`,
                      );
                      alert(`Share link for ${item.name} copied!`);
                    }
                  } else {
                    const doc = await getDocument(item.id);
                    if (doc)
                      setShareDialog({ open: true, document: doc });
                  }
                } finally {
                  setIsProcessing((p) => {
                    const n = new Set(p);
                    n.delete(item.id);
                    return n;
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
              onClick: async (item: IListItem) => {
                setIsProcessing((p) => new Set(p).add(item.id));
                try {
                  const newId =
                    item.itemType === "folder"
                      ? await duplicateFolder(item.id)
                      : await duplicateDocument(item.id);
                  if (!newId) alert(`Failed to copy ${item.name}`);
                } finally {
                  setIsProcessing((p) => {
                    const n = new Set(p);
                    n.delete(item.id);
                    return n;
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
              onClick: async (item: IListItem) => {
                if (item.itemType === "folder") {
                  window.open(`/api/folders/${item.id}/download`, "_blank");
                  return;
                }

                setIsProcessing((p) => new Set(p).add(item.id));
                try {
                  // Fetch document from Firestore
                  const doc = await getDocument(item.id);
                  if (!doc) {
                    throw new Error("Document not found");
                  }
                  const htmlContent = doc.pages?.[0]?.content || "";

                  // Convert stored pageSettings to API format
                  const storedSettings = doc.pageSettings || {};
                  const pageSizeKey = (storedSettings.pageSize?.toLowerCase() ||
                    "letter") as PageSizeId;
                  const pageSize = PAGE_SIZES[pageSizeKey] || PAGE_SIZES.letter;
                  const isLandscape =
                    storedSettings.orientation === "landscape";

                  const pageSettings = {
                    width: isLandscape ? pageSize.height : pageSize.width,
                    height: isLandscape ? pageSize.width : pageSize.height,
                    marginTop: (storedSettings.marginTop || 72) / 72,
                    marginRight: (storedSettings.marginRight || 72) / 72,
                    marginBottom: (storedSettings.marginBottom || 72) / 72,
                    marginLeft: (storedSettings.marginLeft || 72) / 72,
                  };

                  // Generate PDF
                  const response = await fetch("/api/generate-pdf", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      htmlContent,
                      pageSettings,
                      documentTitle: doc.title || item.name,
                    }),
                  });

                  if (!response.ok) {
                    const error = await response.json();
                    throw new Error(error.error || "Failed to generate PDF");
                  }

                  // Download blob
                  const blob = await response.blob();
                  const contentDisposition = response.headers.get(
                    "Content-Disposition",
                  );
                  let filename = `${doc.title || "document"}.pdf`;
                  if (contentDisposition) {
                    const matches = /filename="([^"]+)"/.exec(
                      contentDisposition,
                    );
                    if (matches?.[1]) filename = matches[1];
                  }

                  const url = URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = filename;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  URL.revokeObjectURL(url);
                } catch (error) {
                  console.error("PDF download error:", error);
                  alert(
                    `Failed to download: ${error instanceof Error ? error.message : "Unknown error"}`,
                  );
                } finally {
                  setIsProcessing((p) => {
                    const n = new Set(p);
                    n.delete(item.id);
                    return n;
                  });
                }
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
              onClick: (item: IListItem) =>
                setDeleteDialog({ open: true, item }),
            },
          ]
        : []),
    ],
    [
      enableOpen,
      enableOpenNewTab,
      enableDetails,
      enableRename,
      enableShare,
      enableCopy,
      enableDownload,
      enableDelete,
      updateFolder,
      duplicateDocument,
      duplicateFolder,
    ],
  );

  const itemsWithFormattedDates = useMemo(
    () =>
      items.map((item) => {
        const date = item.timestamp?.updatedAt ?? item.updatedAt;
        return {
          ...item,
          formattedDate: date
            ? formatDistanceToNow(new Date(date), { addSuffix: true })
            : "Unknown",
        };
      }),
    [items],
  );

  const sortedItems = useMemo(() => {
    if (!enableSorting) return itemsWithFormattedDates;
    const sorted = [...itemsWithFormattedDates].sort((a, b) => {
      let aValue: any, bValue: any;
      switch (sortField) {
        case "name":
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case "modified":
          aValue = new Date(a.timestamp.createdAt).getTime();
          bValue = new Date(b.timestamp.createdAt).getTime();
          break;
        case "owner":
          aValue = getUserName(a.owner);
          bValue = getUserName(b.owner);
          break;
        case "location":
          aValue =
            a.sharing?.isShared && a.owner !== user?.id
              ? "Shared with me"
              : getLocationName(a.location);
          bValue =
            b.sharing?.isShared && b.owner !== user?.id
              ? "Shared with me"
              : getLocationName(b.location);
          break;
        default:
          return 0;
      }
      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortDirection === "asc"
          ? aValue.localeCompare(bValue)
          : -aValue.localeCompare(bValue);
      }
      return sortDirection === "asc"
        ? aValue < bValue
          ? -1
          : 1
        : aValue > bValue
          ? -1
          : 1;
    });
    return sorted.sort((a, b) =>
      a.itemType === "folder" && b.itemType !== "folder"
        ? -1
        : b.itemType === "folder" && a.itemType !== "folder"
          ? 1
          : 0,
    );
  }, [
    itemsWithFormattedDates,
    sortField,
    sortDirection,
    enableSorting,
    getLocationName,
    getUserName,
  ]);

  const handleSort = useCallback(
    (field: SortField) => {
      if (!enableSorting) return;
      if (sortField === field) {
        setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
      } else {
        setSortField(field);
        setSortDirection("asc");
      }
    },
    [enableSorting, sortField],
  );

  const getSortIcon = useCallback(
    (field: SortField) => {
      if (!enableSorting || sortField !== field)
        return <ArrowUpDown className="h-4 w-4 opacity-50" />;
      return sortDirection === "asc" ? (
        <ArrowUp className="h-4 w-4" />
      ) : (
        <ArrowDown className="h-4 w-4" />
      );
    },
    [enableSorting, sortField, sortDirection],
  );

  const handleItemAction = useCallback(
    (action: IMenuAction, item: IListItem, event?: React.MouseEvent) => {
      event?.preventDefault();
      event?.stopPropagation();
      if (sheetOpen.open) setSheetOpen({ open: false });
      setOpenDropdowns((prev) => {
        const n = new Set(prev);
        n.delete(item.id);
        return n;
      });
      action.onClick(item);
    },
    [sheetOpen.open],
  );

  const handleDotsClick = useCallback(
    (item: IListItem, event: React.MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      if (isMobile) setSheetOpen({ open: true, item });
    },
    [isMobile],
  );

  const handleDeleteConfirm = useCallback(async () => {
    if (deleteDialog.isBulk) {
      const list = sortedItems.filter((i) => selectedItems.has(i.id));
      if (!list.length) return;
      setIsProcessing((p) => {
        const n = new Set(p);
        list.forEach((i) => n.add(i.id));
        return n;
      });
      try {
        await Promise.all(
          list.map((i) =>
            i.itemType === "folder" ? deleteFolder(i.id) : deleteDocument(i.id),
          ),
        );
        setSelectedItems(new Set());
        setDeleteDialog({ open: false });
      } finally {
        setIsProcessing((p) => {
          const n = new Set(p);
          list.forEach((i) => n.delete(i.id));
          return n;
        });
      }
    } else if (deleteDialog.item) {
      const item = deleteDialog.item;
      setIsProcessing((p) => new Set(p).add(item.id));
      try {
        const success =
          item.itemType === "folder"
            ? await deleteFolder(item.id)
            : await deleteDocument(item.id);
        if (success) setDeleteDialog({ open: false });
      } finally {
        setIsProcessing((p) => {
          const n = new Set(p);
          n.delete(item.id);
          return n;
        });
      }
    }
  }, [deleteDialog, selectedItems, sortedItems, deleteFolder, deleteDocument]);

  const handleRename = useCallback(
    async (newName: string) => {
      if (!renameDialog.item) return;
      const item = renameDialog.item;
      setIsProcessing((p) => new Set(p).add(item.id));
      try {
        const success =
          item.itemType === "folder"
            ? await updateFolder(item.id, { name: newName })
            : await updateDocument(item.id, { title: newName });
        if (success) setRenameDialog({ open: false });
      } finally {
        setIsProcessing((p) => {
          const n = new Set(p);
          n.delete(item.id);
          return n;
        });
      }
    },
    [renameDialog.item, updateFolder, updateDocument],
  );

  const handleItemClick = useCallback(
    (item: IListItem) => {
      router.push(
        item.itemType === "folder"
          ? `/folder/${item.id}`
          : `/document/${item.id}`,
      );
    },
    [router],
  );

  const toggleItemSelection = useCallback((id: string) => {
    setSelectedItems((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelectedItems((prev) =>
      prev.size === sortedItems.length
        ? new Set()
        : new Set(sortedItems.map((i) => i.id)),
    );
  }, [sortedItems]);

  const clearSelection = useCallback(() => setSelectedItems(new Set()), []);

  const handleBulkDelete = useCallback(() => {
    const list = sortedItems.filter((i) => selectedItems.has(i.id));
    if (list.length) setDeleteDialog({ open: true, isBulk: true });
  }, [selectedItems, sortedItems]);

  const handleBulkDownload = useCallback(async () => {
    const list = sortedItems.filter((i) => selectedItems.has(i.id));
    if (!list.length) return;

    setIsProcessing((p) => {
      const n = new Set(p);
      list.forEach((i) => n.add(i.id));
      return n;
    });

    try {
      for (const item of list) {
        if (item.itemType === "folder") {
          window.open(`/api/folders/${item.id}/download`, "_blank");
          continue;
        }

        // Fetch and generate PDF for documents
        const doc = await getDocument(item.id);
        if (!doc) continue;

        const htmlContent = doc.pages?.[0]?.content || "";

        // Convert stored pageSettings to API format
        const storedSettings = doc.pageSettings || {};
        const pageSizeKey = (storedSettings.pageSize?.toLowerCase() ||
          "letter") as PageSizeId;
        const pageSize = PAGE_SIZES[pageSizeKey] || PAGE_SIZES.letter;
        const isLandscape = storedSettings.orientation === "landscape";

        const pageSettings = {
          width: isLandscape ? pageSize.height : pageSize.width,
          height: isLandscape ? pageSize.width : pageSize.height,
          marginTop: (storedSettings.marginTop || 72) / 72,
          marginRight: (storedSettings.marginRight || 72) / 72,
          marginBottom: (storedSettings.marginBottom || 72) / 72,
          marginLeft: (storedSettings.marginLeft || 72) / 72,
        };

        const response = await fetch("/api/generate-pdf", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            htmlContent,
            pageSettings,
            documentTitle: doc.title || item.name,
          }),
        });

        if (response.ok) {
          const blob = await response.blob();
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `${doc.title || "document"}.pdf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }
      }
    } finally {
      setIsProcessing((p) => {
        const n = new Set(p);
        list.forEach((i) => n.delete(i.id));
        return n;
      });
    }
  }, [selectedItems, sortedItems]);

  const handleBulkShare = useCallback(async () => {
    const list = sortedItems.filter((i) => selectedItems.has(i.id));
    if (!list.length) return;
    setIsProcessing((p) => {
      const n = new Set(p);
      list.forEach((i) => n.add(i.id));
      return n;
    });
    try {
      await Promise.all(
        list.map((i) => {
          const updates =
            i.itemType === "folder"
              ? {
                  permissions: {
                    ...i.permissions,
                    sharedWith: [{ id: "public", access: "viewer" as const }],
                  },
                }
              : {
                  sharing: {
                    isShared: true,
                    sharedWith: [{ email: "public", access: "viewer" as const }],
                  },
                };
          return i.itemType === "folder"
            ? updateFolder(i.id, updates)
            : updateDocument(i.id, updates);
        }),
      );
      setSelectedItems(new Set());
    } finally {
      setIsProcessing((p) => {
        const n = new Set(p);
        list.forEach((i) => n.delete(i.id));
        return n;
      });
    }
  }, [selectedItems, sortedItems, updateFolder, updateDocument]);

  const renderMenuItems = useCallback(
    (item: IListItem, isContextMenu: boolean) => {
      const MenuItem = isContextMenu ? ContextMenuItem : DropdownMenuItem;
      const Separator = isContextMenu
        ? ContextMenuSeparator
        : DropdownMenuSeparator;
      return menuActions.map((action) => (
        <Fragment key={action.id}>
          {(action.separator === "before" || action.separator === "both") && (
            <Separator />
          )}
          <MenuItem
            onClick={(e) => handleItemAction(action, item, e)}
            className={
              action.variant === "destructive"
                ? "text-destructive focus:text-destructive"
                : ""
            }
          >
            <action.icon className="mr-2 h-4 w-4" />
            {typeof action.label === "function"
              ? action.label(item)
              : action.label}
          </MenuItem>
          {(action.separator === "after" || action.separator === "both") && (
            <Separator />
          )}
        </Fragment>
      ));
    },
    [menuActions, handleItemAction],
  );

  const ItemRowSkeleton = () => (
    <TableRow className="h-20 border-b">
      {enableBulkSelection && (
        <TableCell className="py-4">
          <Skeleton className="h-4 w-4 rounded" />
        </TableCell>
      )}
      <TableCell className="py-4">
        <Skeleton className="h-5 w-40 rounded" />
      </TableCell>
      <TableCell className="hidden sm:table-cell py-4">
        <Skeleton className="h-4 w-28 rounded" />
      </TableCell>
      <TableCell className="hidden md:table-cell py-4">
        <Skeleton className="h-8 w-20 rounded-full" />
      </TableCell>
      <TableCell className="hidden lg:table-cell py-4">
        <Skeleton className="h-4 w-24 rounded" />
      </TableCell>
      <TableCell className="py-4">
        <Skeleton className="h-5 w-5 rounded mx-auto" />
      </TableCell>
    </TableRow>
  );

  const EmptyState = () => {
    const folderId = parent || user?.id;
    const {
      icon: Icon,
      title,
      description,
      action,
      actionLink,
    } = mode === "recent-files"
      ? {
          icon: FileText,
          title: "No recent files",
          description: "Create your first document",
          action: "Create Document",
          actionLink: `/document/new/templates?folderId=${folderId}`,
        }
      : {
          icon: FileText,
          title: "This folder is empty",
          description: "Create your first document",
          action: "Create Document",
          actionLink: `/document/new/templates?folderId=${folderId}`,
        };
    return (
      <TableRow>
        <TableCell colSpan={enableBulkSelection ? 6 : 5} className="h-64">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 p-3 rounded-full bg-muted">
              <Icon className="h-8 w-8 " />
            </div>
            <h3 className="text-lg font-medium mb-1">{title}</h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-xs">
              {description}
            </p>
            <Button asChild size="sm">
              <a href={actionLink}>{action}</a>
            </Button>
          </div>
        </TableCell>
      </TableRow>
    );
  };

  const renderItem = useCallback(
    (item: IListItem) => {
      const _isProcessing = isProcessing.has(item.id);
      const isSelected = selectedItems.has(item.id);
      const row = (
        <TableRow
          className={`cursor-pointer h-20 border-b transition-colors hover:bg-secondary/50 ${isSelected ? "bg-primary/5 dark:bg-primary/10" : ""} ${_isProcessing ? "opacity-50 pointer-events-none" : ""}`}
          onClick={() => handleItemClick(item)}
        >
          {enableBulkSelection && (
            <TableCell onClick={(e) => e.stopPropagation()} className="py-4">
              <Checkbox
                checked={isSelected}
                className="border border-border"
                onCheckedChange={() => toggleItemSelection(item.id)}
              />
            </TableCell>
          )}
          <TableCell className="font-medium py-4">
            <div className="flex items-center gap-3">
              {item.itemType === "folder" ? (
                <FolderIcon
                  folder={item as unknown as IFolderItem}
                  className="h-5 w-5 flex-shrink-0"
                />
              ) : (
                React.createElement(getFileIcon(item.name), {
                  className: "h-5 w-5 flex-shrink-0",
                })
              )}
              <span className="truncate">{item.name || "Untitled"}</span>
              {item.sharing?.isShared && (
                <Users className="h-4 w-4 flex-shrink-0" />
              )}
            </div>
          </TableCell>
          <TableCell className="hidden sm:table-cell text-sm text-muted-foreground py-4">
            {item.itemType === "folder"
              ? `${item.category} • ${item.meta?.fileCount || 0} Files`
              : `You edited • ${(item as any).formattedDate}`}
          </TableCell>
          <TableCell className="hidden md:table-cell py-4">
            <div className="flex items-center gap-2">
              <UserAvatar
                user={{ id: item.owner }}
                seed={settings.avatarSeed}
                size={32}
              />
              <span className="text-sm text-muted-foreground truncate">
                {getUserName(item.owner)}
              </span>
            </div>
          </TableCell>
          <TableCell className="hidden lg:table-cell py-4">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 hover:bg-transparent"
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(
                      item.location && item.location !== "root"
                        ? `/folder/${item.location}`
                        : "/vault",
                    );
                  }}
                >
                  <Folder className="h-4 w-4 mr-1 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground truncate">
                    {item.sharing?.isShared && item.owner !== user?.id
                      ? "Shared with me"
                      : getLocationName(item.location)}
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Go to{" "}
                {item.sharing?.isShared && item.owner !== user?.id
                  ? "Shared with me"
                  : getLocationName(item.location)}
              </TooltipContent>
            </Tooltip>
          </TableCell>
          <TableCell className="text-right py-4">
            {isMobile ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => handleDotsClick(item, e)}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            ) : enableDropdownMenu ? (
              <DropdownMenu
                open={openDropdowns.has(item.id)}
                onOpenChange={(open) => toggleDropdown(item.id, open)}
              >
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {renderMenuItems(item, false)}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </TableCell>
        </TableRow>
      );

      return enableContextMenu ? (
        <ContextMenu key={item.id}>
          <ContextMenuTrigger asChild>{row}</ContextMenuTrigger>
          <ContextMenuContent>{renderMenuItems(item, true)}</ContextMenuContent>
        </ContextMenu>
      ) : (
        <React.Fragment key={item.id}>{row}</React.Fragment>
      );
    },
    [
      isProcessing,
      selectedItems,
      enableBulkSelection,
      enableDropdownMenu,
      enableContextMenu,
      isMobile,
      openDropdowns,
      handleItemClick,
      toggleItemSelection,
      handleDotsClick,
      toggleDropdown,
      renderMenuItems,
      settings.avatarSeed,
      getUserName,
      getLocationName,
    ],
  );

  const bulkActionToolbar = enableBulkSelection && selectedItems.size > 0 && (
    <div className="flex items-center justify-between pr-2 py-1 rounded-xl">
      <div className="flex items-center gap-2">
        <Button
          variant="link"
          size="icon"
          className="rounded-full"
          onClick={clearSelection}
        >
          <X className="h-4 w-4" />
        </Button>
        <span className="font-medium">{selectedItems.size} selected</span>
      </div>
      <div className="flex items-center gap-2">
        {enableShare && (
          <Button
            variant="outline"
            className="rounded-full"
            size="sm"
            onClick={handleBulkShare}
          >
            <Share className="h-4 w-4 mr-1" /> Share
          </Button>
        )}
        {enableDownload && (
          <Button variant="outline" size="sm" onClick={handleBulkDownload}>
            <Download className="h-4 w-4" />{" "}
          </Button>
        )}
        {enableDelete && (
          <Button
            variant="destructive"
            className="rounded-full"
            size="sm"
            onClick={handleBulkDelete}
          >
            <Trash className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );

  const table = (
    <div className="rounded-md px-0">
      {bulkActionToolbar}
      <Table>
        <TableHeader>
          <TableRow className="border-b h-12 hover:bg-transparent bg-transparent">
            {enableBulkSelection && (
              <TableHead className="w-12 py-3">
                <Checkbox
                  checked={
                    selectedItems.size > 0 &&
                    selectedItems.size === sortedItems.length
                  }
                  onCheckedChange={toggleSelectAll}
                  className="border border-border"
                  // @ts-expect-error - indeterminate prop not in types
                  indeterminate={
                    selectedItems.size > 0 &&
                    selectedItems.size < sortedItems.length
                      ? true
                      : undefined
                  }
                />
              </TableHead>
            )}
            <TableHead className="py-3">
              {enableSorting ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("name")}
                  className="gap-2 font-semibold"
                >
                  Name {getSortIcon("name")}
                </Button>
              ) : (
                <span className="font-semibold">Name</span>
              )}
            </TableHead>
            <TableHead className="hidden sm:table-cell py-3">
              {enableSorting ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("modified")}
                  className="gap-2 font-semibold"
                >
                  Details {getSortIcon("modified")}
                </Button>
              ) : (
                <span className="font-semibold">Details</span>
              )}
            </TableHead>
            <TableHead className="hidden md:table-cell py-3">
              {enableSorting ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("owner")}
                  className="gap-2 font-semibold"
                >
                  Owner {getSortIcon("owner")}
                </Button>
              ) : (
                <span className="font-semibold">Owner</span>
              )}
            </TableHead>
            <TableHead className="hidden lg:table-cell py-3">
              {enableSorting ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("location")}
                  className="gap-2 font-semibold"
                >
                  Location {getSortIcon("location")}
                </Button>
              ) : (
                <span className="font-semibold">Location</span>
              )}
            </TableHead>
            <TableHead className="w-12 py-3"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => <ItemRowSkeleton key={i} />)
          ) : sortedItems.length === 0 ? (
            <EmptyState />
          ) : (
            sortedItems.map(renderItem)
          )}
        </TableBody>
      </Table>
      {hasMore && (
        <div className="flex justify-center py-4">
          <Button
            variant="outline"
            onClick={onLoadMore}
            disabled={isLoadingMore}
            className="min-w-[120px]"
          >
            {isLoadingMore ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading…
              </>
            ) : (
              "Load More"
            )}
          </Button>
        </div>
      )}
    </div>
  );

  const dialogs = (
    <>
      {enableDelete && (
        <DeleteConfirmationDialog
          open={deleteDialog.open}
          onOpenChange={(open) => setDeleteDialog({ open })}
          itemName={deleteDialog.item?.name || ""}
          itemType={deleteDialog.item?.itemType || "file"}
          onConfirm={handleDeleteConfirm}
          isLoading={
            deleteDialog.isBulk
              ? Array.from(selectedItems).some((id) => isProcessing.has(id))
              : deleteDialog.item
                ? isProcessing.has(deleteDialog.item.id)
                : false
          }
          count={deleteDialog.isBulk ? selectedItems.size : undefined}
        />
      )}
      {enableRename && (
        <RenameDialog
          open={renameDialog.open}
          onOpenChange={(open) => setRenameDialog({ open })}
          itemName={renameDialog.item?.name || ""}
          itemType={renameDialog.item?.itemType || "file"}
          onConfirm={handleRename}
          isLoading={
            renameDialog.item ? isProcessing.has(renameDialog.item.id) : false
          }
        />
      )}
      {enableShare && shareDialog.document && (
        <ShareDocumentDialog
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
            <SheetTitle>Actions for {sheetOpen.item?.name}</SheetTitle>
          </SheetHeader>
          <div className="grid gap-2 py-4">
            {menuActions.map((action) => (
              <Button
                key={action.id}
                variant="ghost"
                className={`justify-start ${action.variant === "destructive" ? "text-destructive" : ""}`}
                onClick={(e) =>
                  sheetOpen.item && handleItemAction(action, sheetOpen.item, e)
                }
              >
                <action.icon className="mr-2 h-4 w-4" />
                {typeof action.label === "function"
                  ? action.label(sheetOpen.item!)
                  : action.label}
              </Button>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );

  if (!collapsible) {
    return (
      <TooltipProvider>
        {showHeadline && (
          <h2 className="text-lg font-semibold mb-4">{headlineText}</h2>
        )}
        {table}
        {dialogs}
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        {showHeadline && (
          <div className="mb-4 z-20 sticky top-0">
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className="glass-button-primitive -shadow-sm border gap-2 pl-0"
              >
                <h2 className="text-lg font-semibold">{headlineText}</h2>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
              </Button>
            </CollapsibleTrigger>
          </div>
        )}
        <CollapsibleContent className="space-y-4">
          {table}
          {dialogs}
        </CollapsibleContent>
      </Collapsible>
    </TooltipProvider>
  );
});
