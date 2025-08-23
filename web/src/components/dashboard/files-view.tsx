import { ChevronDown, MoreHorizontal, Folder, Users, Share, Trash, Edit, Download, Copy, ExternalLink, FileText, Image, FileCode, FileSpreadsheet, Presentation, Archive, Music, Video, FileType } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { DeleteConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { fileToasts } from "@/lib/toast";
import { generateFileUrl } from "@/lib/slug-utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { Fragment, useState, type ReactNode } from "react";
import type { IFileItem } from "@/types/Dashboard";

// Function to get appropriate icon based on file extension
function getFileIcon(fileName: string) {
  const extension = fileName.split('.').pop()?.toLowerCase();
  
  switch (extension) {
    // Documents
    case 'pdf':
      return FileType;
    case 'doc':
    case 'docx':
      return FileText;
    case 'xls':
    case 'xlsx':
      return FileSpreadsheet;
    case 'ppt':
    case 'pptx':
      return Presentation;
    
    // Images
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
    case 'svg':
    case 'webp':
      return Image;
    
    // Design files
    case 'sketch':
    case 'fig':
    case 'ai':
    case 'psd':
      return FileCode;
    
    // Archives
    case 'zip':
    case 'rar':
    case '7z':
    case 'tar':
      return Archive;
    
    // Audio
    case 'mp3':
    case 'wav':
    case 'flac':
    case 'm4a':
      return Music;
    
    // Video
    case 'mp4':
    case 'avi':
    case 'mov':
    case 'webm':
      return Video;
    
    // Default
    default:
      return FileText;
  }
}
import { formatDistanceToNow } from "date-fns";

export interface IFileViewProps {
  showHeadline?: boolean;
  headlineText?: string | ReactNode;
  files: IFileItem[];
  isLoading?: boolean;
}

export function FilesView({
  showHeadline,
  headlineText,
  files,
  isLoading,
}: IFileViewProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; file?: IFileItem }>({ open: false });
  const [sheetOpen, setSheetOpen] = useState<{ open: boolean; file?: IFileItem }>({ open: false });
  const isMobile = useIsMobile();

  const handleFileAction = (action: string, file: IFileItem, event?: React.MouseEvent) => {
    event?.preventDefault();
    event?.stopPropagation();
    
    // Close sheet if open
    if (sheetOpen.open) {
      setSheetOpen({ open: false });
    }
    
    switch (action) {
      case 'open':
        window.location.href = generateFileUrl(file.name);
        break;
      case 'openInNewTab':
        window.open(generateFileUrl(file.name), '_blank');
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

  // Skeleton component for loading state
  const FileRowSkeleton = () => (
    <TableRow className="border-t border-neutral-400">
      <TableCell className="p-2 md:p-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-6 w-6 rounded" />
          <div className="flex flex-col gap-1 flex-1">
            <Skeleton className="h-4 w-32" />
            <div className="sm:hidden">
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden sm:table-cell p-2 md:p-4">
        <Skeleton className="h-3 w-24" />
      </TableCell>
      <TableCell className="hidden md:table-cell p-2 md:p-4">
        <div className="flex items-center gap-2">
          <Skeleton className="h-6 w-6 rounded-full" />
          <Skeleton className="h-3 w-8" />
        </div>
      </TableCell>
      <TableCell className="hidden lg:table-cell p-2 md:p-4">
        <Skeleton className="h-6 w-20 rounded" />
      </TableCell>
      <TableCell className="p-2 md:p-4">
        <Skeleton className="h-4 w-4" />
      </TableCell>
    </TableRow>
  )

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      {showHeadline && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1">
            <CollapsibleTrigger className="flex items-center gap-2 w-full text-left">
              {isLoading ? (
                <Skeleton className="h-7 w-48" />
              ) : (
                <>
                  <h2 className="text-xl font-semibold text-primary">
                    {headlineText || "Recent Drafts"}
                  </h2>
                  <ChevronDown
                    className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                      }`}
                  />
                </>
              )}
            </CollapsibleTrigger>
          </div>
        </div>
      )}
      <CollapsibleContent>
        <div className="bg-neutral-200 rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-muted-foreground font-medium p-2 md:p-4">Name</TableHead>
                <TableHead className="text-muted-foreground font-medium hidden sm:table-cell p-2 md:p-4">Reason suggested</TableHead>
                <TableHead className="text-muted-foreground font-medium hidden md:table-cell p-2 md:p-4">Owner</TableHead>
                <TableHead className="text-muted-foreground font-medium hidden lg:table-cell p-2 md:p-4">Location</TableHead>
                <TableHead className="w-12 p-2 md:p-4"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }, (_, i) => (
                  <FileRowSkeleton key={i} />
                ))
              ) : (
                files.map((file) => (
                  <TooltipProvider key={file.id}>
                    <ContextMenu>
                      <ContextMenuTrigger asChild>
                        <TableRow className="group border-t border-neutral-400 hover:bg-white/50 transition-colors cursor-pointer">
                          <TableCell 
                            className="p-0 sm:p-2 md:p-4" 
                            onClick={() => handleFileAction('open', file)}
                          >
                      <div className="flex items-center gap-3 min-w-0 p-2 sm:p-0">
                        <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                          {(() => {
                            // Check if it's an actual image file, not just a preview type
                            const extension = file.name.split('.').pop()?.toLowerCase();
                            const isActualImage = ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(extension || '');
                            
                            if (isActualImage && file.meta.preview.type === "image") {
                              return (
                                <img
                                  src={file.meta.preview.src}
                                  alt={file.name}
                                  className="object-cover w-full h-full rounded"
                                />
                              );
                            } else {
                              const IconComponent = getFileIcon(file.name);
                              return <IconComponent className="w-6 h-6 text-muted-foreground" />;
                            }
                          })()}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-foreground truncate">
                              {file.name}
                            </span>
                            {file.sharing?.isShared && (
                              <Users className="w-4 h-4 text-muted-foreground" />
                            )}
                          </div>
                          {/* Mobile-only info */}
                          <div className="sm:hidden text-sm text-muted-foreground mt-1">
                            You edited • {formatDistanceToNow(new Date(file.timestamp.createdAt), { addSuffix: true })}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground p-2 md:p-4">
                      You edited • {formatDistanceToNow(new Date(file.timestamp.createdAt), { addSuffix: true })}
                    </TableCell>

                    <TableCell className="hidden md:table-cell p-2 md:p-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Tooltip>
                          <TooltipTrigger>
                            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-xs text-white font-medium">
                              me
                            </div>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>You</p>
                          </TooltipContent>
                        </Tooltip>
                        <span className="truncate">me</span>
                      </div>
                    </TableCell>

                    <TableCell className="hidden lg:table-cell p-2 md:p-4">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            className="flex items-center gap-1 px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm text-gray-700 transition-colors cursor-pointer"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              const folderPath = file.sharing?.isShared ? "/shared" : "/drive";
                              window.location.href = folderPath;
                            }}
                          >
                            <Folder className="w-3 h-3" />
                            <span className="truncate">
                              {file.sharing?.isShared ? "Shared with me" : "My Drive"}
                            </span>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Go to {file.sharing?.isShared ? "Shared with me" : "My Drive"}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TableCell>

                          <TableCell className="text-center p-2 md:p-4">
                            {isMobile ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-1 h-auto text-muted-foreground group-hover:text-foreground opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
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
                                    className="p-1 h-auto text-muted-foreground group-hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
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
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CollapsibleContent>
      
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
    </Collapsible>
  );
}