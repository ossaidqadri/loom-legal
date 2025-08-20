import { useState, useEffect } from 'react';
import { IconArrowLeft, IconFolder, IconFile, IconDownload, IconShare, IconTrash, IconEdit, IconEye, IconUsers, IconCalendar, IconTag, IconPlus } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FoldersView } from "./folders-view";
import { FilesView } from "./files-view";
import { FileContextMenu, FolderContextMenu } from "./context-menu";
import { DeleteDialog, ShareDialog, RenameDialog, CreateDialog, MoveDialog } from "./action-modals";
import type { IFolderItem, IFileItem } from "@/types/Dashboard";
import { getFolderData, formatFileSize, checkPermission } from "@/lib/folder-data";
import { getFolderPermissions, getFilePermissions, getUserDisplayName, getAccessLevelDisplay } from "@/lib/permissions";
import { formatDistanceToNow } from "date-fns";
import { LoadingCard, ErrorState, EmptyState, FileListSkeleton, HeaderSkeleton } from "@/components/ui/loading-states";
import { useToast } from "@/components/ui/toast-system";

interface FolderDetailViewProps {
  folderId: string;
}

interface FolderData {
  folder: IFolderItem;
  subfolders: IFolderItem[];
  files: IFileItem[];
}

export function FolderDetailView({ folderId }: FolderDetailViewProps) {
  const [folderData, setFolderData] = useState<FolderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();
  
  // Modal states
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; item: any; type: 'file' | 'folder' }>({ open: false, item: null, type: 'file' });
  const [shareDialog, setShareDialog] = useState<{ open: boolean; item: any }>({ open: false, item: null });
  const [renameDialog, setRenameDialog] = useState<{ open: boolean; item: any }>({ open: false, item: null });
  const [createDialog, setCreateDialog] = useState<{ open: boolean; type: 'file' | 'folder' }>({ open: false, type: 'file' });
  const [moveDialog, setMoveDialog] = useState<{ open: boolean; item: any }>({ open: false, item: null });

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const data = await getFolderData(folderId);
        if (data) {
          setFolderData(data);
          setError(null);
        } else {
          setError('Folder not found');
        }
      } catch (err) {
        setError('Failed to load folder data');
        console.error('Error loading folder:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [folderId]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <a href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</a>
          <span>/</span>
          <span className="text-foreground font-medium">Loading...</span>
        </div>
        <HeaderSkeleton />
        <FileListSkeleton count={5} />
      </div>
    );
  }

  if (error || !folderData) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <a href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</a>
          <span>/</span>
          <span className="text-foreground font-medium">Error</span>
        </div>
        <ErrorState
          title="Folder not found"
          description={error || 'The requested folder could not be found. It may have been moved or deleted.'}
          onRetry={() => window.location.reload()}
          showRetry={true}
        />
      </div>
    );
  }

  const { folder, subfolders, files } = folderData;
  const folderPermissions = getFolderPermissions(folder);
  const canWrite = folderPermissions.canWrite;
  const canDelete = folderPermissions.canDelete;

  // Action handlers
  const handleFileAction = (action: string, file: IFileItem) => {
    switch (action) {
      case 'open':
        window.open(`/file/${file.id}`, '_blank');
        break;
      case 'delete':
        setDeleteDialog({ open: true, item: file, type: 'file' });
        break;
      case 'share':
        setShareDialog({ open: true, item: file });
        break;
      case 'rename':
        setRenameDialog({ open: true, item: file });
        break;
      case 'move':
        setMoveDialog({ open: true, item: file });
        break;
      case 'download':
        // Handle download
        console.log('Download file:', file.name);
        break;
      default:
        console.log('File action:', action, file.name);
    }
  };

  const handleFolderAction = (action: string, folder: IFolderItem) => {
    switch (action) {
      case 'open':
        window.open(`/folder/${folder.id}`, '_blank');
        break;
      case 'delete':
        setDeleteDialog({ open: true, item: folder, type: 'folder' });
        break;
      case 'share':
        setShareDialog({ open: true, item: folder });
        break;
      case 'rename':
        setRenameDialog({ open: true, item: folder });
        break;
      case 'move':
        setMoveDialog({ open: true, item: folder });
        break;
      case 'new-file':
        setCreateDialog({ open: true, type: 'file' });
        break;
      case 'new-folder':
        setCreateDialog({ open: true, type: 'folder' });
        break;
      default:
        console.log('Folder action:', action, folder.name);
    }
  };

  const handleDelete = () => {
    const itemName = deleteDialog.item?.name;
    const itemType = deleteDialog.type;
    
    // Simulate delete operation
    setTimeout(() => {
      toast.success(
        `${itemType === 'file' ? 'File' : 'Folder'} deleted`,
        `"${itemName}" has been moved to trash.`,
        {
          action: {
            label: 'Undo',
            onClick: () => {
              toast.info('Restore feature', 'This would restore the deleted item.');
            }
          }
        }
      );
    }, 500);
    
    setDeleteDialog({ open: false, item: null, type: 'file' });
  };

  const handleShare = (users: string[], access: string) => {
    const itemName = shareDialog.item?.name;
    
    toast.success(
      'Shared successfully',
      `"${itemName}" has been shared with ${users.length} user${users.length > 1 ? 's' : ''}.`
    );
    
    setShareDialog({ open: false, item: null });
  };

  const handleRename = (newName: string) => {
    const oldName = renameDialog.item?.name;
    
    toast.success(
      'Renamed successfully',
      `"${oldName}" has been renamed to "${newName}".`
    );
    
    setRenameDialog({ open: false, item: null });
  };

  const handleCreate = (name: string, type: 'file' | 'folder') => {
    toast.success(
      `${type === 'file' ? 'File' : 'Folder'} created`,
      `"${name}" has been created in "${folder.name}".`
    );
    
    setCreateDialog({ open: false, type: 'file' });
  };

  const handleMove = (targetFolderId: string) => {
    const itemName = moveDialog.item?.name;
    
    toast.success(
      'Moved successfully',
      `"${itemName}" has been moved to the selected folder.`
    );
    
    setMoveDialog({ open: false, item: null });
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <a href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</a>
        <span>/</span>
        <span className="text-foreground font-medium">{folder.name}</span>
      </div>

      {/* Folder Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div 
                className="p-4 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: folder.meta.color }}
              >
                <IconFolder className="h-8 w-8 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl mb-2">{folder.name}</CardTitle>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <IconFile className="h-4 w-4" />
                    {folder.meta.fileCount} items
                  </span>
                  <span className="flex items-center gap-1">
                    <IconCalendar className="h-4 w-4" />
                    Updated {formatDistanceToNow(new Date(folder.timestamp.updatedAt), { addSuffix: true })}
                  </span>
                  <span className="flex items-center gap-1">
                    <IconUsers className="h-4 w-4" />
                    {folder.permissions.sharedWith?.length || 0} shared
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {canWrite && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setCreateDialog({ open: true, type: 'file' })}
                >
                  <IconPlus className="h-4 w-4 mr-2" />
                  New File
                </Button>
              )}
              {folderPermissions.canShare && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShareDialog({ open: true, item: folder })}
                >
                  <IconShare className="h-4 w-4 mr-2" />
                  Share
                </Button>
              )}
              {canWrite && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setRenameDialog({ open: true, item: folder })}
                >
                  <IconEdit className="h-4 w-4 mr-2" />
                  Rename
                </Button>
              )}
              {canDelete && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setDeleteDialog({ open: true, item: folder, type: 'folder' })}
                >
                  <IconTrash className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Tags */}
          {folder.tags.length > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <IconTag className="h-4 w-4 text-muted-foreground" />
              <div className="flex flex-wrap gap-1">
                {folder.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Folder Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Category:</span>
              <p className="font-medium capitalize">{folder.category}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Owner:</span>
              <p className="font-medium">{getUserDisplayName(folder.permissions.owner)}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Created:</span>
              <p className="font-medium">
                {formatDistanceToNow(new Date(folder.timestamp.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>

          {/* Permissions Info */}
          {folder.permissions.sharedWith && folder.permissions.sharedWith.length > 0 && (
            <div className="mt-4">
              <span className="text-sm text-muted-foreground">Shared with:</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {folder.permissions.sharedWith.map((user) => (
                  <Badge key={user.id} variant="outline" className="text-xs">
                    {getUserDisplayName(user.id)} ({getAccessLevelDisplay(user.access)})
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Subfolders */}
      {subfolders.length > 0 && (
        <div>
          <FoldersView
            folders={subfolders}
            showHeadline={true}
            headlineText="Subfolders"
            openInNew={false}
          />
        </div>
      )}

      {/* Files */}
      {files.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Files</h2>
          <div className="grid gap-4">
            {files.map((file) => (
              <FileContextMenu key={file.id} file={file} onAction={handleFileAction}>
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 min-w-0 flex-grow">
                      {/* File Preview */}
                      <div className="flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden flex items-center justify-center bg-gray-100">
                        {file.meta.preview.type === "image" ? (
                          <img
                            src={file.meta.preview.src}
                            alt={file.name}
                            className="object-cover w-full h-full"
                          />
                        ) : (
                          <div
                            style={{ color: file.meta.preview.color }}
                            className="p-2"
                          >
                            <IconFile className="w-6 h-6" />
                          </div>
                        )}
                      </div>
                      
                      {/* File Details */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-foreground truncate mb-1">
                          {file.name}
                        </h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{file.size ? formatFileSize(file.size) : 'Unknown size'}</span>
                          <span>
                            {formatDistanceToNow(new Date(file.timestamp.updatedAt), { addSuffix: true })}
                          </span>
                          <span className="flex items-center gap-1">
                            {file.sharing?.isShared ? (
                              <>
                                <IconUsers className="h-3 w-3" />
                                Shared
                              </>
                            ) : (
                              <>
                                <IconEye className="h-3 w-3" />
                                Private
                              </>
                            )}
                          </span>
                        </div>
                        
                        {/* File Tags */}
                        {file.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {file.tags.slice(0, 3).map((tag) => (
                              <Badge key={tag} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                            {file.tags.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{file.tags.length - 3} more
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* File Actions */}
                    <div className="flex items-center gap-2">
                      {(() => {
                        const filePermissions = getFilePermissions(file);
                        return (
                          <>
                            {filePermissions.canRead && (
                              <Button asChild variant="ghost" size="sm">
                                <a href={`/file/${file.id}`}>
                                  <IconEye className="h-4 w-4" />
                                </a>
                              </Button>
                            )}
                            <Button variant="ghost" size="sm">
                              <IconDownload className="h-4 w-4" />
                            </Button>
                            {filePermissions.canWrite && (
                              <Button variant="ghost" size="sm">
                                <IconEdit className="h-4 w-4" />
                              </Button>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                  </CardContent>
                </Card>
              </FileContextMenu>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {subfolders.length === 0 && files.length === 0 && (
        <EmptyState
          icon={IconFolder}
          title="This folder is empty"
          description="There are no files or subfolders in this directory yet. Start by uploading a file or creating a new folder."
          action={canWrite ? {
            label: "Create New File",
            onClick: () => setCreateDialog({ open: true, type: 'file' })
          } : undefined}
        />
      )}

      {/* Modals */}
      <DeleteDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ open, item: null, type: 'file' })}
        item={deleteDialog.item}
        type={deleteDialog.type}
        onConfirm={handleDelete}
      />

      <ShareDialog
        open={shareDialog.open}
        onOpenChange={(open) => setShareDialog({ open, item: null })}
        item={shareDialog.item}
        onShare={handleShare}
      />

      <RenameDialog
        open={renameDialog.open}
        onOpenChange={(open) => setRenameDialog({ open, item: null })}
        item={renameDialog.item}
        onRename={handleRename}
      />

      <CreateDialog
        open={createDialog.open}
        onOpenChange={(open) => setCreateDialog({ open, type: 'file' })}
        type={createDialog.type}
        parentFolder={folder.name}
        onCreate={handleCreate}
      />

      <MoveDialog
        open={moveDialog.open}
        onOpenChange={(open) => setMoveDialog({ open, item: null })}
        item={moveDialog.item}
        availableFolders={subfolders}
        onMove={handleMove}
      />
    </div>
  );
}