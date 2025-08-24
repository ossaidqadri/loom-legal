import { Folder, Share, Trash, Edit, Download, Copy, MenuIcon, Dot, EllipsisVertical } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { DeleteConfirmationDialog } from "@/components/ui/confirmation-dialog"
import { folderToasts } from "@/lib/toast"
import { generateFolderUrl } from "@/lib/slug-utils"
import { Fragment, useState, type ReactNode } from "react"
import type { IFolderItem } from "@/types/Home"
import { Button } from "../ui/button"
export interface IFolderViewProps {
  showHeadline?: boolean,
  headlineText?: string | ReactNode,
  initialFolderCount?: number,
  folders: IFolderItem[],
  openInNew?: boolean,
  isLoading?: boolean
}
export function FoldersView({ showHeadline, headlineText, initialFolderCount, folders, openInNew, isLoading }: IFolderViewProps) {
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; folder?: IFolderItem }>({ open: false });

  // Default to 5 folder's before view-more
  if (!initialFolderCount) initialFolderCount = 3;
  const initialFolders = folders.slice(0, initialFolderCount);
  const additionalFolders = folders.slice(initialFolderCount);

  const handleFolderAction = (action: string, folder: IFolderItem, event?: React.MouseEvent) => {
    event?.preventDefault();
    event?.stopPropagation();

    switch (action) {
      case 'open':
        window.open(generateFolderUrl(folder.name), openInNew ? '_blank' : '_self');
        break;
      case 'rename':
        // Placeholder for rename functionality
        folderToasts.error('rename', folder.name, 'Feature not implemented');
        break;
      case 'share':
        folderToasts.shared(folder.name);
        break;
      case 'copy':
        // Placeholder for copy functionality
        folderToasts.error('copy', folder.name, 'Feature not implemented');
        break;
      case 'download':
        folderToasts.error('download', folder.name, 'Feature not implemented');
        break;
      case 'delete':
        setDeleteDialog({ open: true, folder });
        break;
    }
  };

  const handleDeleteConfirm = () => {
    if (deleteDialog.folder) {
      folderToasts.deleted(deleteDialog.folder.name);
      setDeleteDialog({ open: false });
    }
  };

  const renderFolderItem = (folder: IFolderItem) => (
    <ContextMenu key={folder.id}>
      <ContextMenuTrigger asChild>
        <a
          href={`/folder/${folder.id}`}
          target={!!openInNew ? '_blank' : '_self'}
          aria-label={`Open folder ${folder.name} containing ${folder.meta.fileCount} files`}
          aria-describedby={`folder-${folder.id}-description`} className="group"
          onClick={(e) => handleFolderAction('open', folder, e)}>
          <div
            className="flex items-center px-2 py-2 md:px-4 md:pr-1 md:p-2 border space-between bg-white w-full rounded-sm group-hover:rounded-xl transition-all group-hover:bg-neutral-300 cursor-pointer"
          >
            <div className="mr-4"><Folder fill={folder.meta.color} stroke={folder.meta.color} className={`b-none w-6 h-6`} aria-hidden="true" /></div>
            <div className="w-full relative overflow-hidden">
              <h3 className="whitespace-nowrap text-ellipsis font-semibold">{folder.name}</h3>
              <p className="whitespace-nowrap text-ellipsis text-sm text-neutral-500 capitalize">{folder.category} · {folder.meta.fileCount} Files</p>
            </div>
            <Button variant={'ghost'} className="hidden md:flex group-hover:opacity-100 opacity-0 transition-all duration-150 rounded-full p-0 m-0" size={'icon'}>
              <EllipsisVertical className="p-0 m-0" />
            </Button>
          </div>
        </a>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onClick={(e) => handleFolderAction('open', folder, e)}>
          <Folder className="mr-2 h-4 w-4" />
          Open
        </ContextMenuItem>
        <ContextMenuItem onClick={(e) => handleFolderAction('rename', folder, e)}>
          <Edit className="mr-2 h-4 w-4" />
          Rename
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={(e) => handleFolderAction('share', folder, e)}>
          <Share className="mr-2 h-4 w-4" />
          Share
        </ContextMenuItem>
        <ContextMenuItem onClick={(e) => handleFolderAction('copy', folder, e)}>
          <Copy className="mr-2 h-4 w-4" />
          Make a copy
        </ContextMenuItem>
        <ContextMenuItem onClick={(e) => handleFolderAction('download', folder, e)}>
          <Download className="mr-2 h-4 w-4" />
          Download
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem
          onClick={(e) => handleFolderAction('delete', folder, e)}
          className="text-destructive focus:text-destructive"
        >
          <Trash className="mr-2 h-4 w-4" />
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );

  // Skeleton component for loading state
  const FolderSkeleton = () => (
    <div className="flex flex-col items-center p-4 bg-white border rounded-md">
      <Skeleton className="h-8 w-12 rounded-lg mb-3" />
      <Skeleton className="h-4 w-20 mb-1" />
      <Skeleton className="h-3 w-16" />
    </div>
  )

  // Show loading skeletons when loading
  if (isLoading) {
    return (
      <Fragment>
        {showHeadline && (
          <Skeleton className="h-12 w-full mb-6" />
        )}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-2 md:gap-4 mb-4">
          {Array.from({ length: initialFolderCount || 5 }, (_, i) => (
            <FolderSkeleton key={i} />
          ))}
        </div>
        <Skeleton className="h-8 w-40" />
      </Fragment>
    )
  }

  if (!folders.length) return null;

  return (
    <Fragment>
      {additionalFolders.length > 0 ? (
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="more-folders" className="border-none">
            {/* Header with title and accordion trigger */}
            <div className="flex items-center justify-between mb-4">
              {showHeadline && (
                <h2 className="text-lg font-semibold">
                  {headlineText}
                </h2>
              )}
              <AccordionTrigger className="hover:no-underline text-teal-600 font-medium hover:text-teal-700 transition-colors justify-center gap-2 px-0 py-0 h-auto [&>svg]:w-4 [&>svg]:h-4">
                <span className="sr-only">View {additionalFolders.length} more folders</span>
              </AccordionTrigger>
            </div>

            {/* Always show initial folders */}
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4 mb-4">
              {initialFolders.map(renderFolderItem)}
            </div>

            {/* Accordion content for additional folders */}
            <AccordionContent className="pt-0">
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4">
                {additionalFolders.map(renderFolderItem)}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ) : (
        <div>
          {/* Header without accordion when no additional folders */}
          {showHeadline && (
            <h2 className="text-lg font-semibold">
              {headlineText}
            </h2>
          )}

          {/* Show all folders when no additional folders */}
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4">
            {initialFolders.map(renderFolderItem)}
          </div>
        </div>
      )}

      <DeleteConfirmationDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ open })}
        itemName={deleteDialog.folder?.name || ''}
        itemType="folder"
        onConfirm={handleDeleteConfirm}
      />
    </Fragment>
  )
}