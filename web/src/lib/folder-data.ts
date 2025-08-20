import type { IFolderItem, IFileItem } from '@/types/Dashboard';

interface FolderData {
  folder: IFolderItem;
  subfolders: IFolderItem[];
  files: IFileItem[];
}

const folderDataMap: Record<string, () => Promise<FolderData>> = {
  'folder-1': () => import('@/data/dashboard/folders/project-documents.json').then(m => m.default),
  'folder-2': () => import('@/data/dashboard/folders/holiday-photos.json').then(m => m.default),
  'folder-3': () => import('@/data/dashboard/folders/design-assets.json').then(m => m.default),
  'folder-4': () => import('@/data/dashboard/folders/financial-records.json').then(m => m.default),
};

export async function getFolderData(folderId: string): Promise<FolderData | null> {
  const loader = folderDataMap[folderId];
  if (!loader) {
    return null;
  }
  
  try {
    return await loader();
  } catch (error) {
    console.error(`Failed to load folder data for ${folderId}:`, error);
    return null;
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function getFileExtensionIcon(extension: string): string {
  const iconMap: Record<string, string> = {
    'pdf': 'file-text',
    'docx': 'file-text',
    'doc': 'file-text',
    'xlsx': 'table',
    'xls': 'table',
    'pptx': 'presentation',
    'ppt': 'presentation',
    'jpg': 'image',
    'jpeg': 'image',
    'png': 'image',
    'gif': 'image',
    'svg': 'image',
    'mp4': 'video',
    'avi': 'video',
    'mov': 'video',
    'mp3': 'music',
    'wav': 'music',
    'sketch': 'palette',
    'ai': 'palette',
    'psd': 'palette',
    'zip': 'archive',
    'rar': 'archive',
    'txt': 'file-text',
    'md': 'file-text',
  };
  
  return iconMap[extension.toLowerCase()] || 'file';
}

export function checkPermission(
  permissions: { canRead: boolean; canWrite: boolean; canDelete: boolean },
  action: 'read' | 'write' | 'delete'
): boolean {
  switch (action) {
    case 'read':
      return permissions.canRead;
    case 'write':
      return permissions.canWrite;
    case 'delete':
      return permissions.canDelete;
    default:
      return false;
  }
}