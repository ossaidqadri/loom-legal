import { Download, Edit, Trash, Share, Copy, Eye, FolderPlus, FilePlus, Star, Archive, ArrowRight, Info } from "lucide-react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import type { IFileItem, IFolderItem } from "@/types/Dashboard";
import { getFilePermissions, getFolderPermissions } from "@/lib/permissions";

interface FileContextMenuProps {
  file: IFileItem;
  children: React.ReactNode;
  onAction?: (action: string, item: IFileItem) => void;
}

interface FolderContextMenuProps {
  folder: IFolderItem;
  children: React.ReactNode;
  onAction?: (action: string, item: IFolderItem) => void;
}

export function FileContextMenu({ file, children, onAction }: FileContextMenuProps) {
  const permissions = getFilePermissions(file);
  
  const handleAction = (action: string) => {
    onAction?.(action, file);
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-64">
        {permissions.canRead && (
          <ContextMenuItem onClick={() => handleAction('open')}>
            <Eye className="w-4 h-4 mr-2" />
            Open
            <ContextMenuShortcut>Enter</ContextMenuShortcut>
          </ContextMenuItem>
        )}
        
        <ContextMenuItem onClick={() => handleAction('download')}>
          <Download className="w-4 h-4 mr-2" />
          Download
          <ContextMenuShortcut>⌘D</ContextMenuShortcut>
        </ContextMenuItem>

        {permissions.canRead && (
          <ContextMenuItem onClick={() => handleAction('preview')}>
            <Eye className="w-4 h-4 mr-2" />
            Quick Preview
            <ContextMenuShortcut>Space</ContextMenuShortcut>
          </ContextMenuItem>
        )}

        <ContextMenuSeparator />

        {permissions.canWrite && (
          <ContextMenuItem onClick={() => handleAction('rename')}>
            <Edit className="w-4 h-4 mr-2" />
            Rename
            <ContextMenuShortcut>F2</ContextMenuShortcut>
          </ContextMenuItem>
        )}

        {permissions.canShare && (
          <ContextMenuItem onClick={() => handleAction('share')}>
            <Share className="w-4 h-4 mr-2" />
            Share
            <ContextMenuShortcut>⌘⇧S</ContextMenuShortcut>
          </ContextMenuItem>
        )}

        <ContextMenuItem onClick={() => handleAction('copy')}>
          <Copy className="w-4 h-4 mr-2" />
          Copy
          <ContextMenuShortcut>⌘C</ContextMenuShortcut>
        </ContextMenuItem>

        {permissions.canWrite && (
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <ArrowRight className="w-4 h-4 mr-2" />
              Move to
            </ContextMenuSubTrigger>
            <ContextMenuSubContent className="w-48">
              <ContextMenuItem onClick={() => handleAction('move-to-folder-1')}>
                📁 Project Documents
              </ContextMenuItem>
              <ContextMenuItem onClick={() => handleAction('move-to-folder-2')}>
                📷 Holiday Photos
              </ContextMenuItem>
              <ContextMenuItem onClick={() => handleAction('move-to-folder-3')}>
                🎨 Design Assets
              </ContextMenuItem>
              <ContextMenuItem onClick={() => handleAction('move-to-folder-4')}>
                💰 Financial Records
              </ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        )}

        <ContextMenuItem onClick={() => handleAction('favorite')}>
          <Star className="w-4 h-4 mr-2" />
          Add to Favorites
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem onClick={() => handleAction('properties')}>
          <Info className="w-4 h-4 mr-2" />
          Properties
          <ContextMenuShortcut>⌘I</ContextMenuShortcut>
        </ContextMenuItem>

        {permissions.canDelete && (
          <>
            <ContextMenuSeparator />
            <ContextMenuItem 
              onClick={() => handleAction('delete')}
              className="text-red-600 focus:text-red-600"
            >
              <Trash className="w-4 h-4 mr-2" />
              Delete
              <ContextMenuShortcut>Del</ContextMenuShortcut>
            </ContextMenuItem>
          </>
        )}
      </ContextMenuContent>
    </ContextMenu>
  );
}

export function FolderContextMenu({ folder, children, onAction }: FolderContextMenuProps) {
  const permissions = getFolderPermissions(folder);
  
  const handleAction = (action: string) => {
    onAction?.(action, folder);
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-64">
        <ContextMenuItem onClick={() => handleAction('open')}>
          <Eye className="w-4 h-4 mr-2" />
          Open
          <ContextMenuShortcut>Enter</ContextMenuShortcut>
        </ContextMenuItem>

        <ContextMenuSeparator />

        {permissions.canWrite && (
          <>
            <ContextMenuItem onClick={() => handleAction('new-file')}>
              <FilePlus className="w-4 h-4 mr-2" />
              New File
              <ContextMenuShortcut>⌘N</ContextMenuShortcut>
            </ContextMenuItem>

            <ContextMenuItem onClick={() => handleAction('new-folder')}>
              <FolderPlus className="w-4 h-4 mr-2" />
              New Folder
              <ContextMenuShortcut>⌘⇧N</ContextMenuShortcut>
            </ContextMenuItem>

            <ContextMenuSeparator />

            <ContextMenuItem onClick={() => handleAction('rename')}>
              <Edit className="w-4 h-4 mr-2" />
              Rename
              <ContextMenuShortcut>F2</ContextMenuShortcut>
            </ContextMenuItem>
          </>
        )}

        {permissions.canShare && (
          <ContextMenuItem onClick={() => handleAction('share')}>
            <Share className="w-4 h-4 mr-2" />
            Share Folder
            <ContextMenuShortcut>⌘⇧S</ContextMenuShortcut>
          </ContextMenuItem>
        )}

        <ContextMenuItem onClick={() => handleAction('copy')}>
          <Copy className="w-4 h-4 mr-2" />
          Copy
          <ContextMenuShortcut>⌘C</ContextMenuShortcut>
        </ContextMenuItem>

        {permissions.canWrite && (
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <ArrowRight className="w-4 h-4 mr-2" />
              Move to
            </ContextMenuSubTrigger>
            <ContextMenuSubContent className="w-48">
              <ContextMenuItem onClick={() => handleAction('move-to-root')}>
                🏠 Root Directory
              </ContextMenuItem>
              <ContextMenuItem onClick={() => handleAction('move-to-folder-1')}>
                📁 Project Documents
              </ContextMenuItem>
              <ContextMenuItem onClick={() => handleAction('move-to-folder-2')}>
                📷 Holiday Photos
              </ContextMenuItem>
              <ContextMenuItem onClick={() => handleAction('move-to-folder-3')}>
                🎨 Design Assets
              </ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        )}

        <ContextMenuItem onClick={() => handleAction('favorite')}>
          <Star className="w-4 h-4 mr-2" />
          Add to Favorites
        </ContextMenuItem>

        <ContextMenuItem onClick={() => handleAction('archive')}>
          <Archive className="w-4 h-4 mr-2" />
          Archive Folder
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem onClick={() => handleAction('properties')}>
          <Info className="w-4 h-4 mr-2" />
          Properties
          <ContextMenuShortcut>⌘I</ContextMenuShortcut>
        </ContextMenuItem>

        {permissions.canDelete && (
          <>
            <ContextMenuSeparator />
            <ContextMenuItem 
              onClick={() => handleAction('delete')}
              className="text-red-600 focus:text-red-600"
            >
              <Trash className="w-4 h-4 mr-2" />
              Delete Folder
              <ContextMenuShortcut>Del</ContextMenuShortcut>
            </ContextMenuItem>
          </>
        )}
      </ContextMenuContent>
    </ContextMenu>
  );
}