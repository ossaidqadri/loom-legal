import { useState, useEffect } from 'react';
import { ArrowLeft, File, Download, Share, Trash, Edit, Eye, Users, Calendar, Tag, Folder } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { IFileItem } from "@/types/Dashboard";
import { formatFileSize, checkPermission } from "@/lib/folder-data";
import { getFilePermissions, getUserDisplayName, getAccessLevelDisplay, getPermissionSummary } from "@/lib/permissions";
import { formatDistanceToNow } from "date-fns";
import { nameToSlug, findFileBySlug, generateFolderUrl } from "@/lib/slug-utils";
import allFiles from "@/data/dashboard/home/files.json";
import allFolders from "@/data/dashboard/home/folders.json";

interface FileDetailViewProps {
  fileId: string;
}

export function FileDetailView({ fileId }: FileDetailViewProps) {
  const [file, setFile] = useState<IFileItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // First try to find by slug
    let foundFile = findFileBySlug(allFiles, fileId);
    
    // If not found by slug, try to find by ID (backwards compatibility)
    if (!foundFile) {
      foundFile = allFiles.find(f => f.id === fileId);
    }
    
    if (foundFile) {
      setFile(foundFile);
      setError(null);
    } else {
      setError('File not found');
    }
    setLoading(false);
  }, [fileId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading file...</p>
        </div>
      </div>
    );
  }

  if (error || !file) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <File className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">File not found</h3>
          <p className="text-muted-foreground mb-4">{error || 'The requested file could not be found.'}</p>
          <Button asChild>
            <a href="/dashboard">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </a>
          </Button>
        </div>
      </div>
    );
  }

  const filePermissions = getFilePermissions(file);
  const canRead = filePermissions.canRead;
  const canWrite = filePermissions.canWrite;
  const canDelete = filePermissions.canDelete;
  
  // Find the folder this file belongs to
  const parentFolder = allFolders.find(folder => folder.id === file.location);

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <a href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</a>
        <span>/</span>
        {parentFolder ? (
          <a href={generateFolderUrl(parentFolder.name)} className="hover:text-foreground transition-colors">
            <Folder className="h-3 w-3 inline mr-1" />
            {parentFolder.name}
          </a>
        ) : (
          <span className="flex items-center">
            <Folder className="h-3 w-3 inline mr-1" />
            Unknown Folder
          </span>
        )}
        <span>/</span>
        <span className="text-foreground font-medium">{file.name}</span>
      </div>

      {/* File Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden flex items-center justify-center bg-gray-100">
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
                    <File className="w-8 h-8" />
                  </div>
                )}
              </div>
              <div>
                <CardTitle className="text-2xl mb-2">{file.name}</CardTitle>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>{file.size ? formatFileSize(file.size) : 'Unknown size'}</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Modified {formatDistanceToNow(new Date(file.timestamp.updatedAt), { addSuffix: true })}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {file.sharing?.isShared ? `Shared with ${file.sharing.sharedWith.length}` : 'Private'}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {canRead && (
                <Button asChild>
                  <a href={`/document/${file.id}`} target="_blank">
                    <Eye className="h-4 w-4 mr-2" />
                    Open
                  </a>
                </Button>
              )}
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              {file.sharing?.isShared && (
                <Button variant="outline">
                  <Share className="h-4 w-4 mr-2" />
                  Share
                </Button>
              )}
              {canWrite && (
                <Button variant="outline">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              )}
              {canDelete && (
                <Button variant="outline">
                  <Trash className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Tags */}
          {file.tags.length > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <Tag className="h-4 w-4 text-muted-foreground" />
              <div className="flex flex-wrap gap-1">
                {file.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* File Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Type:</span>
              <p className="font-medium">{file.meta.type.mime}</p>
              <p className="text-xs text-muted-foreground uppercase">{file.meta.type.extension} file</p>
            </div>
            <div>
              <span className="text-muted-foreground">Owner:</span>
              <p className="font-medium">{getUserDisplayName(file.owner)}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Created:</span>
              <p className="font-medium">
                {formatDistanceToNow(new Date(file.timestamp.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>

          {/* Permissions Info */}
          <div className="mt-4">
            <span className="text-sm text-muted-foreground">Your Access:</span>
            <div className="flex gap-2 mt-2">
              <Badge variant="outline" className="text-xs">
                {getPermissionSummary(filePermissions)}
              </Badge>
              {canRead && <Badge variant="outline" className="text-xs">Read</Badge>}
              {canWrite && <Badge variant="outline" className="text-xs">Write</Badge>}
              {canDelete && <Badge variant="outline" className="text-xs">Delete</Badge>}
            </div>
          </div>

          {/* Sharing Info */}
          {file.sharing?.isShared && file.sharing.sharedWith.length > 0 && (
            <div className="mt-4">
              <span className="text-sm text-muted-foreground">Shared with:</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {file.sharing.sharedWith.map((user) => (
                  <Badge key={user.id} variant="outline" className="text-xs">
                    {getUserDisplayName(user.id)} ({getAccessLevelDisplay(user.access)})
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* File Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
        </CardHeader>
        <CardContent>
          {file.meta.preview.type === "image" ? (
            <div className="flex items-center justify-center p-8 bg-gray-50 rounded-lg">
              <img
                src={file.meta.preview.src}
                alt={file.name}
                className="max-w-full max-h-96 object-contain rounded-lg shadow-sm"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 bg-gray-50 rounded-lg">
              <div
                style={{ color: file.meta.preview.color }}
                className="p-4 mb-4"
              >
                <File className="w-16 h-16" />
              </div>
              <p className="text-muted-foreground">
                Preview not available for this file type
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {file.meta.type.extension.toUpperCase()} files require specific applications to view
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* File Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {canRead && (
              <Button className="justify-start" variant="outline" asChild>
                <a href={`/document/${file.id}`} target="_blank">
                  <Eye className="h-4 w-4 mr-2" />
                  Open File
                </a>
              </Button>
            )}
            <Button className="justify-start" variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            {canWrite && (
              <Button className="justify-start" variant="outline">
                <Edit className="h-4 w-4 mr-2" />
                Edit Properties
              </Button>
            )}
            <Button className="justify-start" variant="outline">
              <Share className="h-4 w-4 mr-2" />
              Share File
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}