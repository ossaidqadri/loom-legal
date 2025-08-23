import { Folder, Share, Trash, Edit, Download, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { DeleteConfirmationDialog } from "@/components/ui/confirmation-dialog"
import { folderToasts } from "@/lib/toast"
import { generateFolderUrl } from "@/lib/slug-utils"
import { Fragment, useState, type ReactNode } from "react"
import type { IFolderItem } from "@/types/Dashboard"

export interface IFolderViewProps {
  showHeadline?: boolean,
  headlineText?: string | ReactNode,
  initialFolderCount?: number,
  folders: IFolderItem[],
  openInNew?: boolean,
  isLoading?: boolean
}
export function FoldersView({ showHeadline, headlineText, initialFolderCount, folders, openInNew, isLoading }: IFolderViewProps) {
  const [showAll, setShowAll] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; folder?: IFolderItem }>({ open: false });
  
  // Default to 5 folder's before view-more
  if (!initialFolderCount) initialFolderCount = 5;
  const displayedFolders = showAll ? folders : folders.slice(0, initialFolderCount);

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

  // Skeleton component for loading state
  const FolderSkeleton = () => (
    <div className="flex flex-col items-center p-4 bg-white border rounded-md">
      <Skeleton className="h-12 w-12 rounded-lg mb-3" />
      <Skeleton className="h-4 w-20 mb-1" />
      <Skeleton className="h-3 w-16" />
    </div>
  )

  // Show loading skeletons when loading
  if (isLoading) {
    return (
      <Fragment>
        <div className="flex items-center justify-between">
          {showHeadline && (
            <Skeleton className="h-7 w-48" />
          )}
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: initialFolderCount || 5 }, (_, i) => (
            <FolderSkeleton key={i} />
          ))}
        </div>
      </Fragment>
    )
  }

  if (!folders.length || !displayedFolders.length) return null;

  return (
    <Fragment>
      <div className="flex items-center justify-between">
        {showHeadline && <h2
          className="text-xl font-semibold text-primary"
        >
          {headlineText}
        </h2>}
        <Button
          variant="outline"
          size="sm"
          className="text-sm cursor-pointer font-medium hover:bg-gray-100 rounded-full"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? 'Show Less ↑' : 'View All →'}
        </Button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {displayedFolders.map((folder) => (
          <ContextMenu key={folder.id}>
            <ContextMenuTrigger asChild>
              <a 
                href={`/folder/${folder.id}`} 
                target={!!openInNew ? '_blank' : '_self'} 
                aria-label={`Open folder ${folder.name} containing ${folder.meta.fileCount} files`}
                aria-describedby={`folder-${folder.id}-description`}
                onClick={(e) => handleFolderAction('open', folder, e)}
              >
                <div
                  className="flex flex-col items-center p-4 bg-white border rounded-md hover:rounded-xl duration-150 hover:bg-background hover:shadow-md transition-all hover:scale-105 cursor-pointer"
                >
                  <div className={`p-3 rounded-lg ${folder.meta.color} mb-3`}>
                    <Folder className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-medium text-center">{folder.name}</span>
                  <span 
                    id={`folder-${folder.id}-description`}
                    className="text-sm text-neutral-800 text-center"
                  >
                    {folder.meta.fileCount} Files · {folder.category}
                  </span>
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
        ))}
      </div>
      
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