import { useState, useEffect } from 'react';
import { IconArrowLeft, IconFolder, IconFile, IconDownload, IconShare, IconTrash, IconEdit, IconEye, IconUsers, IconCalendar, IconTag } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FoldersView } from "./folders-view";
import { FilesView } from "./files-view";
import type { IFolderItem, IFileItem } from "@/types/Dashboard";
import { getFolderData, formatFileSize, checkPermission } from "@/lib/folder-data";
import { getFolderPermissions, getFilePermissions, getUserDisplayName, getAccessLevelDisplay } from "@/lib/permissions";
import { formatDistanceToNow } from "date-fns";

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
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading folder...</p>
        </div>
      </div>
    );
  }

  if (error || !folderData) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <IconFolder className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Folder not found</h3>
          <p className="text-muted-foreground mb-4">{error || 'The requested folder could not be found.'}</p>
          <Button asChild>
            <a href="/dashboard">
              <IconArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </a>
          </Button>
        </div>
      </div>
    );
  }

  const { folder, subfolders, files } = folderData;
  const folderPermissions = getFolderPermissions(folder);
  const canWrite = folderPermissions.canWrite;
  const canDelete = folderPermissions.canDelete;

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
              {folder.permissions.sharedWith && folder.permissions.sharedWith.length > 0 && (
                <Button variant="outline" size="sm">
                  <IconShare className="h-4 w-4 mr-2" />
                  Shared
                </Button>
              )}
              {canWrite && (
                <Button variant="outline" size="sm">
                  <IconEdit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              )}
              {canDelete && (
                <Button variant="outline" size="sm">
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
              <Card key={file.id} className="hover:shadow-md transition-shadow">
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
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {subfolders.length === 0 && files.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <IconFolder className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">This folder is empty</h3>
            <p className="text-muted-foreground text-center max-w-md">
              There are no files or subfolders in this directory yet.
            </p>
            {canWrite && (
              <div className="flex gap-2 mt-4">
                <Button>
                  <IconFile className="h-4 w-4 mr-2" />
                  Upload File
                </Button>
                <Button variant="outline">
                  <IconFolder className="h-4 w-4 mr-2" />
                  Create Folder
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}