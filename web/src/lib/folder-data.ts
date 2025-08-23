import type { IFolderItem, IFileItem } from '@/types/Dashboard';
import { nameToSlug, findFolderBySlug } from '@/lib/slug-utils';
import foldersData from '@/data/dashboard/home/folders.json';

interface FolderData {
  folder: IFolderItem;
  subfolders: IFolderItem[];
  files: IFileItem[];
}

// Map of folder slugs to their data files
const folderDataMap: Record<string, () => Promise<FolderData>> = {
  'constitutional-law-cases': () => import('@/data/dashboard/folders/constitutional-law-cases.json').then(m => m.default),
  'criminal-law-research': () => import('@/data/dashboard/folders/criminal-law-research.json').then(m => m.default),
  'client-case-files': () => import('@/data/dashboard/folders/client-case-files.json').then(m => m.default),
  'legal-templates-forms': () => import('@/data/dashboard/folders/legal-templates-forms.json').then(m => m.default),
  'human-rights-cases': () => import('@/data/dashboard/folders/human-rights-cases.json').then(m => m.default),
};

export async function getFolderData(folderIdentifier: string): Promise<FolderData | null> {
  // First try to find by slug
  let loader = folderDataMap[folderIdentifier];
  
  // If not found by slug, try to find folder by ID and convert to slug
  if (!loader) {
    const folder = foldersData.find(f => f.id === folderIdentifier);
    if (folder) {
      const slug = nameToSlug(folder.name);
      loader = folderDataMap[slug];
    }
  }
  
  if (!loader) {
    console.warn(`No folder data found for identifier: ${folderIdentifier}`);
    return null;
  }
  
  try {
    return await loader();
  } catch (error) {
    console.error(`Failed to load folder data for ${folderIdentifier}:`, error);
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