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
import type { IFolderItem } from "@/types/Dashboard"

// Helper functions for Quick Access styling
function getBackgroundColor(folderName: string): string {
  const colorMap: { [key: string]: string } = {
    'Constitutional Law Cases': 'rgb(59, 130, 246)', // blue
    'Criminal Law Research': 'rgb(34, 197, 94)', // green  
    'Client Case Files': 'rgb(251, 191, 36)', // yellow
    'Legal Templates & Forms': 'rgb(239, 68, 68)', // red
    'Human Rights Cases': 'rgb(6, 182, 212)', // cyan
    'Contracts': 'rgb(59, 130, 246)', // blue
    'Case Files': 'rgb(34, 197, 94)', // green
    'Legal Briefs': 'rgb(251, 191, 36)', // yellow
    'Client Docs': 'rgb(239, 68, 68)', // red
    'AI Analysis': 'rgb(6, 182, 212)', // cyan
    'Templates': 'rgb(20, 184, 166)' // teal
  };
  return colorMap[folderName] || 'rgb(107, 114, 128)';
}

function getDisplayName(folderName: string): string {
  const nameMap: { [key: string]: string } = {
    'Constitutional Law Cases': 'Contracts',
    'Criminal Law Research': 'Case Files',
    'Client Case Files': 'Legal Briefs', 
    'Legal Templates & Forms': 'Client Docs',
    'Human Rights Cases': 'AI Analysis'
  };
  return nameMap[folderName] || folderName;
}

function getStatusLabel(folderName: string): string {
  const statusMap: { [key: string]: string } = {
    'Constitutional Law Cases': 'Active',
    'Criminal Law Research': 'Active',
    'Client Case Files': 'Drafts',
    'Legal Templates & Forms': 'Confidential', 
    'Human Rights Cases': 'Reports'
  };
  return statusMap[folderName] || 'Legal Forms';
}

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
  if (!initialFolderCount) initialFolderCount = 5;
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

  // Helper component to render folder items
  const renderFolderItem = (folder: IFolderItem) => (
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
            className="flex flex-col items-center p-6 bg-white rounded-lg hover:shadow-md transition-all hover:scale-[1.02] cursor-pointer"
          >
            <div className={`p-4 rounded-full mb-4`} style={{ backgroundColor: getBackgroundColor(folder.name) }}>
              <Folder className="w-6 h-6 text-white" aria-hidden="true" />
            </div>
            <h3 className="font-semibold text-gray-900 text-center mb-1">{getDisplayName(folder.name)}</h3>
            <p className="text-sm text-gray-600 mb-2">{getStatusLabel(folder.name)}</p>
            <span 
              id={`folder-${folder.id}-description`}
              className="text-sm text-gray-500"
            >
              {folder.meta.fileCount} files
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
  );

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
        {showHeadline && (
          <Skeleton className="h-7 w-48 mb-6" />
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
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
            <div className="flex items-center justify-between mb-6">
              {showHeadline && (
                <h2 className="text-2xl font-semibold text-gray-900">
                  {headlineText}
                </h2>
              )}
              <AccordionTrigger className="hover:no-underline text-teal-600 font-medium hover:text-teal-700 transition-colors justify-center gap-2 px-0 py-0 h-auto [&>svg]:w-4 [&>svg]:h-4">
                <span className="sr-only">View {additionalFolders.length} more folders</span>
              </AccordionTrigger>
            </div>
            
            {/* Always show initial folders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
              {initialFolders.map(renderFolderItem)}
            </div>
            
            {/* Accordion content for additional folders */}
            <AccordionContent className="pt-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {additionalFolders.map(renderFolderItem)}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ) : (
        <Fragment>
          {/* Header without accordion when no additional folders */}
          {showHeadline && (
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              {headlineText}
            </h2>
          )}
          
          {/* Show all folders when no additional folders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {initialFolders.map(renderFolderItem)}
          </div>
        </Fragment>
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