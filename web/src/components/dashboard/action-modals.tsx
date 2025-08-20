import { useState } from 'react';
import { IconTrash, IconShare, IconEdit, IconFolderPlus, IconFilePlus, IconArrowRight, IconAlertTriangle, IconUsers, IconLock, IconGlobe } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { IFileItem, IFolderItem } from "@/types/Dashboard";
import { formatFileSize } from "@/lib/folder-data";
import { getUserDisplayName } from "@/lib/permissions";

interface DeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: IFileItem | IFolderItem | null;
  type: 'file' | 'folder';
  onConfirm: () => void;
}

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: IFileItem | IFolderItem | null;
  onShare: (users: string[], access: string) => void;
}

interface RenameDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: IFileItem | IFolderItem | null;
  onRename: (newName: string) => void;
}

interface CreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: 'file' | 'folder';
  parentFolder?: string;
  onCreate: (name: string, type: 'file' | 'folder') => void;
}

interface MoveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: IFileItem | IFolderItem | null;
  availableFolders: IFolderItem[];
  onMove: (targetFolderId: string) => void;
}

export function DeleteDialog({ open, onOpenChange, item, type, onConfirm }: DeleteDialogProps) {
  if (!item) return null;

  const itemCount = type === 'folder' && 'meta' in item ? item.meta.fileCount : 0;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
              <IconTrash className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <AlertDialogTitle>Delete {type}</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{item.name}"?
              </AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>
        
        <div className="py-4">
          {type === 'folder' && itemCount > 0 && (
            <div className="flex items-center gap-2 p-3 bg-orange-50 rounded-lg">
              <IconAlertTriangle className="w-5 h-5 text-orange-600" />
              <div className="text-sm">
                <p className="font-medium text-orange-800">This folder contains {itemCount} items</p>
                <p className="text-orange-700">All files and subfolders will be permanently deleted.</p>
              </div>
            </div>
          )}
          
          <p className="text-sm text-muted-foreground mt-3">
            This action cannot be undone. The {type} will be permanently removed from your account.
          </p>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700"
          >
            Delete {type}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function ShareDialog({ open, onOpenChange, item, onShare }: ShareDialogProps) {
  const [shareWith, setShareWith] = useState('');
  const [accessLevel, setAccessLevel] = useState('viewer');
  const [isPublic, setIsPublic] = useState(false);
  const [sharedUsers, setSharedUsers] = useState<string[]>([]);

  if (!item) return null;

  const handleAddUser = () => {
    if (shareWith.trim() && !sharedUsers.includes(shareWith.trim())) {
      setSharedUsers([...sharedUsers, shareWith.trim()]);
      setShareWith('');
    }
  };

  const handleRemoveUser = (user: string) => {
    setSharedUsers(sharedUsers.filter(u => u !== user));
  };

  const handleShare = () => {
    onShare(sharedUsers, accessLevel);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <IconShare className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <DialogTitle>Share "{item.name}"</DialogTitle>
              <DialogDescription>
                Give others access to this {'meta' in item ? 'folder' : 'file'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Public sharing toggle */}
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div className="flex items-center gap-3">
              <IconGlobe className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Public access</p>
                <p className="text-sm text-muted-foreground">Anyone with the link can view</p>
              </div>
            </div>
            <Switch checked={isPublic} onCheckedChange={setIsPublic} />
          </div>

          {/* Add users */}
          <div className="space-y-2">
            <Label>Share with people</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Enter email address"
                value={shareWith}
                onChange={(e) => setShareWith(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddUser()}
              />
              <Select value={accessLevel} onValueChange={setAccessLevel}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="viewer">Viewer</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  {'meta' in item && <SelectItem value="admin">Admin</SelectItem>}
                </SelectContent>
              </Select>
              <Button onClick={handleAddUser} disabled={!shareWith.trim()}>
                Add
              </Button>
            </div>
          </div>

          {/* Shared users list */}
          {sharedUsers.length > 0 && (
            <div className="space-y-2">
              <Label>Shared with</Label>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {sharedUsers.map((user) => (
                  <div key={user} className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center gap-2">
                      <Avatar className="w-6 h-6">
                        <AvatarFallback className="text-xs">
                          {user.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm">{user}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">{accessLevel}</Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveUser(user)}
                        className="h-6 w-6 p-0"
                      >
                        ×
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleShare}>
            Share
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function RenameDialog({ open, onOpenChange, item, onRename }: RenameDialogProps) {
  const [newName, setNewName] = useState(item?.name || '');

  const handleRename = () => {
    if (newName.trim() && newName !== item?.name) {
      onRename(newName.trim());
      onOpenChange(false);
    }
  };

  if (!item) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
              <IconEdit className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <DialogTitle>Rename {'meta' in item ? 'folder' : 'file'}</DialogTitle>
              <DialogDescription>
                Enter a new name for "{item.name}"
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>New name</Label>
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleRename()}
              placeholder="Enter new name"
              autoFocus
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleRename}
            disabled={!newName.trim() || newName === item.name}
          >
            Rename
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function CreateDialog({ open, onOpenChange, type, parentFolder, onCreate }: CreateDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = () => {
    if (name.trim()) {
      onCreate(name.trim(), type);
      onOpenChange(false);
      setName('');
      setDescription('');
    }
  };

  const Icon = type === 'folder' ? IconFolderPlus : IconFilePlus;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              <Icon className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <DialogTitle>Create new {type}</DialogTitle>
              <DialogDescription>
                {parentFolder ? `Create a new ${type} in "${parentFolder}"` : `Create a new ${type}`}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>{type === 'folder' ? 'Folder' : 'File'} name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleCreate()}
              placeholder={`Enter ${type} name`}
              autoFocus
            />
          </div>

          {type === 'folder' && (
            <div className="space-y-2">
              <Label>Description (optional)</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter folder description"
                rows={3}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleCreate}
            disabled={!name.trim()}
          >
            Create {type}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function MoveDialog({ open, onOpenChange, item, availableFolders, onMove }: MoveDialogProps) {
  const [selectedFolder, setSelectedFolder] = useState('');

  const handleMove = () => {
    if (selectedFolder) {
      onMove(selectedFolder);
      onOpenChange(false);
    }
  };

  if (!item) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
              <IconArrowRight className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <DialogTitle>Move "{item.name}"</DialogTitle>
              <DialogDescription>
                Select a destination folder
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Destination folder</Label>
            <Select value={selectedFolder} onValueChange={setSelectedFolder}>
              <SelectTrigger>
                <SelectValue placeholder="Select folder" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="root">📁 Root Directory</SelectItem>
                {availableFolders.map((folder) => (
                  <SelectItem key={folder.id} value={folder.id}>
                    📁 {folder.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleMove}
            disabled={!selectedFolder}
          >
            Move
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}