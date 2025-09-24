import { getCloudStore } from '@/lib/cloudstore';
import { useCollection } from '@/hooks/useCollection';
import type { IFolderItem } from '@shared-types';
// Generate ID function (simple implementation)
const generateId = () => Math.random().toString(36).substring(2) + Date.now().toString(36);

export function useFolders(parentId?: string | null) {
  const cloudStore = getCloudStore();
  
  // Skip if parentId is undefined (legacy mode)
  const query = parentId !== undefined ? cloudStore.query
    .where('parentId', 'EQUAL', parentId || null)
    .where('tenantId', 'EQUAL', '12') // Hardcoded tenant ID
    .orderBy('createdAt', 'DESCENDING') : null;

  const { data: folders, loading, error, operations } = useCollection('folders', query);

  // Create folder operation
  const createFolder = async (name: string, category: string = 'legal') => {
    const folderData: Partial<IFolderItem> = {
      id: generateId(),
      name,
      category,
      parentId: parentId || null,
      tags: [],
      meta: {
        fileCount: 0,
        color: 'hsl(142.1 76.2% 36.3%)',
        icon: 'folder'
      },
      permissions: {
        owner: 'current-user',
        canRead: true,
        canWrite: true,
        canDelete: true,
        sharedWith: []
      },
      tenantId: '12',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return await operations.insert(folderData);
  };

  // Update folder operation
  const updateFolder = async (folderId: string, updates: Partial<IFolderItem>) => {
    const updateQuery = cloudStore.query.where('id', 'EQUAL', folderId);
    const updateData = {
      ...updates,
      updatedAt: new Date()
    };
    return await operations.update(updateQuery, updateData);
  };

  // Delete folder operation
  const deleteFolder = async (folderId: string) => {
    const deleteQuery = cloudStore.query.where('id', 'EQUAL', folderId);
    return await operations.remove(deleteQuery);
  };

  // Share folder operation
  const shareFolder = async (folderId: string, userIds: string[], access: 'viewer' | 'editor' = 'viewer') => {
    const sharedWith = userIds.map(userId => ({
      userId,
      access,
      addedAt: new Date()
    }));

    return await updateFolder(folderId, {
      permissions: {
        owner: 'current-user',
        canRead: true,
        canWrite: true,
        canDelete: true,
        sharedWith
      }
    });
  };

  return {
    folders: folders as IFolderItem[],
    loading,
    error,
    operations: {
      createFolder,
      updateFolder,
      deleteFolder,
      shareFolder,
      // Raw operations for advanced use
      insert: operations.insert,
      update: operations.update,
      remove: operations.remove,
      get: operations.get
    }
  };
}