import { FileText, FileType, MoreHorizontal, ExternalLink, Edit, Share, Copy, Download, Trash, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { DeleteConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { fileToasts } from "@/lib/toast";
import { generateFileUrl, nameToSlug } from "@/lib/slug-utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { formatDistanceToNow } from "date-fns";
import { Fragment, useState } from "react";
import type { IFileItem } from "@/types/Home";

// Helper functions for Recent Activity
function getFileIcon(fileName: string) {
  const extension = fileName.split('.').pop()?.toLowerCase();
  return extension === 'pdf' ? FileType : FileText;
}

function getReasonBadge(file: IFileItem) {
  // Determine reason based on file properties
  const now = new Date();
  const updatedAt = new Date(file.timestamp.updatedAt);
  const hoursSinceUpdate = (now.getTime() - updatedAt.getTime()) / (1000 * 60 * 60);

  if (hoursSinceUpdate < 24) {
    return { text: "Recently accessed", variant: "default" as const, color: "bg-blue-100 text-blue-800" };
  } else if (file.sharing?.isShared) {
    return { text: "Shared with you", variant: "secondary" as const, color: "bg-green-100 text-green-800" };
  } else {
    return { text: "AI suggested", variant: "outline" as const, color: "bg-purple-100 text-purple-800" };
  }
}

function getOwnerName(ownerId: string): string {
  const ownerMap: { [key: string]: string } = {
    'user-a': 'John Smith',
    'senior-partner': 'Sarah Wilson',
    'legal-team': 'Legal Templates'
  };
  return ownerMap[ownerId] || ownerId;
}

function getLocationName(file: IFileItem): string {
  // Map location folder IDs to display names
  const locationMap: { [key: string]: string } = {
    'folder-1': 'Contracts',
    'folder-2': 'Case Files',
    'folder-3': 'Case Files',
    'folder-4': 'Templates',
    'folder-5': 'Templates'
  };
  return locationMap[file.location] || 'My Drive';
}

export interface RecentActivityProps {
  files: IFileItem[];
  showHeadline?: boolean;
  headlineText?: string;
  initialFileCount?: number;
  isLoading?: boolean;
}

export function RecentActivity({ files, showHeadline = true, headlineText = "Recent Activity", initialFileCount, isLoading }: RecentActivityProps) {
  // Default to 3 files before view-more
  if (!initialFileCount) initialFileCount = 3;
  const initialFiles = files.slice(0, initialFileCount);
  const additionalFiles = files.slice(initialFileCount);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; file?: IFileItem }>({ open: false });
  const [sheetOpen, setSheetOpen] = useState<{ open: boolean; file?: IFileItem }>({ open: false });
  const [showAllFiles, setShowAllFiles] = useState(false);
  const isMobile = useIsMobile();

  const handleFileAction = (action: string, file: IFileItem, event?: React.MouseEvent) => {
    // Only prevent default for non-open actions
    if (action !== 'open') {
      event?.preventDefault();
      event?.stopPropagation();
    }

    // Close sheet if open
    if (sheetOpen.open) {
      setSheetOpen({ open: false });
    }

    switch (action) {
      case 'open':
        window.location.href = `/document/${nameToSlug(file.name)}`;
        break;
      case 'openInNewTab':
        window.open(`/document/${nameToSlug(file.name)}`, '_blank');
        break;
      case 'showDetails':
        window.location.href = generateFileUrl(file.name);
        break;
      case 'rename':
        fileToasts.error('rename', file.name, 'Feature not implemented');
        break;
      case 'share':
        fileToasts.shared(file.name);
        break;
      case 'copy':
        fileToasts.copied(file.name);
        break;
      case 'download':
        fileToasts.downloadStarted(file.name);
        break;
      case 'delete':
        setDeleteDialog({ open: true, file });
        break;
    }
  };

  const handleDotsClick = (file: IFileItem, event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();

    if (isMobile) {
      setSheetOpen({ open: true, file });
    }
  };

  const handleDeleteConfirm = () => {
    if (deleteDialog.file) {
      fileToasts.deleted(deleteDialog.file.name);
      setDeleteDialog({ open: false });
    }
  };

  // Helper component to render file rows
  const renderFileRow = (file: IFileItem) => {
    const IconComponent = getFileIcon(file.name);
    const reasonBadge = getReasonBadge(file);

    return (
      <TooltipProvider key={file.id}>
        <ContextMenu>
          <ContextMenuTrigger asChild>
            <TableRow
              className="group border-b hover:bg-neutral-200 transition-colors cursor-pointer"
              onClick={() => handleFileAction('open', file)}
            >
              <TableCell className="py-4 px-4">
                <div className="flex items-center gap-3">
                  <IconComponent className="w-6 h-6 text-red-500" />
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">
                        {getDocumentDisplayName(file.name)}
                      </span>
                      {file.sharing?.isShared && (
                        <Users className="w-4 h-4 text-neutral-600" />
                      )}
                    </div>
                    <span className="capitalize text-xs text-neutral-600">
                      {formatDistanceToNow(new Date(file.timestamp.updatedAt), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              </TableCell>
              <TableCell className="py-4 px-4">
                <span className={`inline-flex capitalize items-center px-2.5 py-0.5 rounded-md text-xs font-medium ${reasonBadge.color}`}>
                  {reasonBadge.text}
                </span>
              </TableCell>
              <TableCell className="py-4 px-4">
                <span className="text-neutral-900">{getOwnerName(file.owner)}</span>
              </TableCell>
              <TableCell className="py-4 px-4">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      className="text-neutral-600 hover:text-neutral-900 transition-colors"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const folderPath = file.sharing?.isShared ? "/shared" : "/drive";
                        window.location.href = folderPath;
                      }}
                    >
                      {getLocationName(file)}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Go to {getLocationName(file)}</p>
                  </TooltipContent>
                </Tooltip>
              </TableCell>
              <TableCell className="py-4 px-4">
                {isMobile ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-1 h-auto text-neutral-400 group-hover:text-neutral-600 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                    onClick={(e) => handleDotsClick(file, e)}
                    aria-label={`More actions for ${file.name}`}
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                ) : (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-1 h-auto text-neutral-400 group-hover:text-neutral-600 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        aria-label={`More actions for ${file.name}`}
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={(e) => handleFileAction('open', file, e)}>
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Open
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={(e) => handleFileAction('openInNewTab', file, e)}>
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Open in new tab
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={(e) => handleFileAction('showDetails', file, e)}>
                        <FileText className="mr-2 h-4 w-4" />
                        Show details
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={(e) => handleFileAction('rename', file, e)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={(e) => handleFileAction('share', file, e)}>
                        <Share className="mr-2 h-4 w-4" />
                        Share
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={(e) => handleFileAction('copy', file, e)}>
                        <Copy className="mr-2 h-4 w-4" />
                        Make a copy
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={(e) => handleFileAction('download', file, e)}>
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={(e) => handleFileAction('delete', file, e)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </TableCell>
            </TableRow>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem onClick={(e) => handleFileAction('open', file, e)}>
              <ExternalLink className="mr-2 h-4 w-4" />
              Open
            </ContextMenuItem>
            <ContextMenuItem onClick={(e) => handleFileAction('openInNewTab', file, e)}>
              <ExternalLink className="mr-2 h-4 w-4" />
              Open in new tab
            </ContextMenuItem>
            <ContextMenuItem onClick={(e) => handleFileAction('showDetails', file, e)}>
              <FileText className="mr-2 h-4 w-4" />
              Show details
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem onClick={(e) => handleFileAction('rename', file, e)}>
              <Edit className="mr-2 h-4 w-4" />
              Rename
            </ContextMenuItem>
            <ContextMenuItem onClick={(e) => handleFileAction('share', file, e)}>
              <Share className="mr-2 h-4 w-4" />
              Share
            </ContextMenuItem>
            <ContextMenuItem onClick={(e) => handleFileAction('copy', file, e)}>
              <Copy className="mr-2 h-4 w-4" />
              Make a copy
            </ContextMenuItem>
            <ContextMenuItem onClick={(e) => handleFileAction('download', file, e)}>
              <Download className="mr-2 h-4 w-4" />
              Download
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem
              onClick={(e) => handleFileAction('delete', file, e)}
              className="text-destructive focus:text-destructive"
            >
              <Trash className="mr-2 h-4 w-4" />
              Delete
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </TooltipProvider>
    );
  };

  // Skeleton component for loading state
  const FileRowSkeleton = () => (
    <TableRow className="border-b border-neutral-100">
      <TableCell className="py-4 px-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-4 w-4 rounded" />
          <div className="flex flex-col gap-1 flex-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      </TableCell>
      <TableCell className="py-4 px-4">
        <Skeleton className="h-6 w-20 rounded-md" />
      </TableCell>
      <TableCell className="py-4 px-4">
        <Skeleton className="h-4 w-24" />
      </TableCell>
      <TableCell className="py-4 px-4">
        <Skeleton className="h-4 w-20" />
      </TableCell>
    </TableRow>
  );

  // Show loading state
  if (isLoading) {
    return (
      <Fragment>
        <div className="space-y-4">
          {showHeadline && (
            <div className="flex items-center justify-between">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-6 w-20" />
            </div>
          )}

          <div className="bg-white rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-neutral-200">
                  <TableHead className="text-neutral-600 font-medium py-3 px-4">Document</TableHead>
                  <TableHead className="text-neutral-600 font-medium py-3 px-4">Reason</TableHead>
                  <TableHead className="text-neutral-600 font-medium py-3 px-4">Owner</TableHead>
                  <TableHead className="text-neutral-600 font-medium py-3 px-4">Location</TableHead>
                  <TableHead className="w-12 py-3 px-4"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: initialFileCount || 3 }, (_, i) => (
                  <FileRowSkeleton key={i} />
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </Fragment>
    );
  }

  if (!files.length) return null;

  return (
    <Fragment>
      <div className="space-y-4">
        {additionalFiles.length > 0 ? (
          <Fragment>
            {/* Header with title and chevron trigger */}
            {showHeadline && (
              <div className="flex items-center justify-between mb-4">
                {showHeadline && (
                  <h2 className="text-lg font-semibold">
                    {headlineText}
                  </h2>
                )}
                <button
                  onClick={() => setShowAllFiles(!showAllFiles)}
                  className="text-teal-600 font-medium hover:text-teal-700 transition-all duration-200 flex items-center gap-1"
                >
                  <svg
                    className={`w-4 h-4 transition-transform duration-200 ${showAllFiles ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                  <span className="sr-only">
                    {showAllFiles ? 'Show less' : `View ${additionalFiles.length} more files`}
                  </span>
                </button>
              </div>
            )}

            {/* Unified table */}
            <div className="bg-white rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-neutral-200">
                    <TableHead className="text-neutral-600 font-medium py-3 px-4">Document</TableHead>
                    <TableHead className="text-neutral-600 font-medium py-3 px-4">Reason</TableHead>
                    <TableHead className="text-neutral-600 font-medium py-3 px-4">Owner</TableHead>
                    <TableHead className="text-neutral-600 font-medium py-3 px-4">Location</TableHead>
                    <TableHead className="w-12 py-3 px-4"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {/* Always show initial files */}
                  {initialFiles.map(renderFileRow)}
                  {/* Additional files with conditional rendering */}
                  {showAllFiles && additionalFiles.map(renderFileRow)}
                </TableBody>
              </Table>
            </div>
          </Fragment>
        ) : (
          <Fragment>
            {/* Header without accordion when no additional files */}
            {showHeadline && (
              <h2 className="text-lg font-semibold">
                {headlineText}
              </h2>
            )}
            {/* Show all files when no additional files */}
            <div className="bg-white- border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-b">
                    <TableHead className="text-net-600 font-medium py-3 px-4">Document</TableHead>
                    <TableHead className="text-neutral-600 font-medium py-3 px-4">Reason</TableHead>
                    <TableHead className="text-neutral-600 font-medium py-3 px-4">Owner</TableHead>
                    <TableHead className="text-neutral-600 font-medium py-3 px-4">Location</TableHead>
                    <TableHead className="w-12 py-3 px-4"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {initialFiles.map(renderFileRow)}
                </TableBody>
              </Table>
            </div>
          </Fragment>
        )}
      </div>

      <DeleteConfirmationDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ open })}
        itemName={deleteDialog.file?.name || ''}
        itemType="file"
        onConfirm={handleDeleteConfirm}
      />

      <Sheet open={sheetOpen.open} onOpenChange={(open) => setSheetOpen({ open })}>
        <SheetContent side="bottom" className="h-auto">
          <SheetHeader>
            <SheetTitle className="text-left">
              Actions for {sheetOpen.file?.name}
            </SheetTitle>
          </SheetHeader>
          <div className="grid gap-2 py-4">
            <Button
              variant="ghost"
              className="justify-start"
              onClick={(e) => sheetOpen.file && handleFileAction('open', sheetOpen.file, e)}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Open
            </Button>
            <Button
              variant="ghost"
              className="justify-start"
              onClick={(e) => sheetOpen.file && handleFileAction('openInNewTab', sheetOpen.file, e)}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Open in new tab
            </Button>
            <Button
              variant="ghost"
              className="justify-start"
              onClick={(e) => sheetOpen.file && handleFileAction('showDetails', sheetOpen.file, e)}
            >
              <FileText className="mr-2 h-4 w-4" />
              Show details
            </Button>
            <Button
              variant="ghost"
              className="justify-start"
              onClick={(e) => sheetOpen.file && handleFileAction('rename', sheetOpen.file, e)}
            >
              <Edit className="mr-2 h-4 w-4" />
              Rename
            </Button>
            <Button
              variant="ghost"
              className="justify-start"
              onClick={(e) => sheetOpen.file && handleFileAction('share', sheetOpen.file, e)}
            >
              <Share className="mr-2 h-4 w-4" />
              Share
            </Button>
            <Button
              variant="ghost"
              className="justify-start"
              onClick={(e) => sheetOpen.file && handleFileAction('copy', sheetOpen.file, e)}
            >
              <Copy className="mr-2 h-4 w-4" />
              Make a copy
            </Button>
            <Button
              variant="ghost"
              className="justify-start"
              onClick={(e) => sheetOpen.file && handleFileAction('download', sheetOpen.file, e)}
            >
              <Download className="mr-2 h-4 w-4" />
              Download
            </Button>
            <Button
              variant="ghost"
              className="justify-start text-destructive hover:text-destructive"
              onClick={(e) => sheetOpen.file && handleFileAction('delete', sheetOpen.file, e)}
            >
              <Trash className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </Fragment>
  );
}

function getDocumentDisplayName(fileName: string): string {
  // Convert file names to match the design
  const nameMap: { [key: string]: string } = {
    'Federation-v-Tamizuddin-Khan-Brief.pdf': 'Contract_Amendment_2024.pdf',
    'Pakistan-Penal-Code-Analysis.docx': 'Case_Brief_Johnson_vs_State.docx',
    'Client-A-Contract-Agreement.pdf': 'NDA_Template_Standard.pdf',
    'Standard-Power-of-Attorney-Template.docx': 'NDA_Template_Standard.pdf',
    'Missing-Persons-Case-Research.pdf': 'NDA_Template_Standard.pdf'
  };
  return nameMap[fileName] || fileName;
}