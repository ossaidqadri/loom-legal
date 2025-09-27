import { useStore } from '@nanostores/react';
import { useCallback } from 'react';
import { nanoid } from 'nanoid';
import cloudStore from '@/lib/cloudstore';
import { $auth } from '@/state/auth';
import type { DocumentCreateInput, Document, IFolderItem } from '@shared-types';

export function useCloudStore() {
  const { user } = useStore($auth);
  
  const createFolder = useCallback(async (input: Partial<DocumentCreateInput> = {}): Promise<string | null> => {
    if (!cloudStore || !user) {
      console.error('CloudStore not available or user not authenticated');
      return null;
    }

    try {
      const docId = nanoid();
      const parentFolder = input.folderId || user.id;
      const newDocument: IFolderItem =
      {
        "id": docId,
        "name": input.name ?? "Untitiled Folder",
        "tags": [],
        "category": "legal",
        "parents": [
          parentFolder
        ],
        "parent": parentFolder,
        "meta": {
          "fileCount": 0,
          "color": "hsl(142.1 76.2% 36.3%)",
          "icon": "scale"
        },
        "permissions": {
          "owner": user.id,
          "canRead": true,
          "canWrite": true,
          "canDelete": true,
          "sharedWith": []
        },
        "timestamp": {
          "createdAt": new Date().toISOString(),
          "updatedAt": new Date().toISOString()
        }
      };

      const folders = cloudStore.collection('folders');
      await folders.insert(newDocument);
      return docId;
    } catch (error) {
      console.error('Failed to create document:', error);
      return null;
    }
  }, [user]);

  const createDocument = useCallback(async (input: Partial<DocumentCreateInput> = {}): Promise<string | null> => {
    if (!cloudStore || !user) {
      console.error('CloudStore not available or user not authenticated');
      return null;
    }

    try {
      const docId = nanoid();
      const defaultPageSettings = {
        pageSize: 'Letter' as const,
        orientation: 'portrait' as const,
        marginTop: 72,
        marginBottom: 72,
        marginLeft: 72,
        marginRight: 72,
      };

      const newDocument: Document = {
        _id: docId,
        title: input.title || 'Untitled Document',
        pages: [{
          id: nanoid(),
          content: input.initialContent || { type: 'doc', content: [] },
          format: input.format || 'Letter',
          pageNumber: 1,
        }],
        currentPage: 1,
        wordCount: 0,
        owner: user.id,
        sharing: {
          isShared: false,
          sharedWith: [],
        },
        permissions: {
          canRead: true,
          canWrite: true,
          canDelete: true,
          canShare: true,
        },
        location: input.folderId || 'root',
        parents: input.folderId ? [input.folderId] : ['root'],
        tags: [],
        meta: {
          type: {
            mime: 'application/json',
            extension: 'json',
          },
          size: 0,
        },
        pageSettings: { ...defaultPageSettings, ...input.pageSettings },
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSaved: new Date(),
      };

      const documentsCollection = cloudStore.collection('documents');
      await documentsCollection.insert(newDocument);
      return docId;
    } catch (error) {
      console.error('Failed to create document:', error);
      return null;
    }
  }, [user]);

  const getDocument = useCallback(async (id: string): Promise<Document | null> => {
    if (!cloudStore) return null;

    try {
      const documentsCollection = cloudStore.collection('documents');
      const query = cloudStore.query.where('_id', '==', id);
      const results = await documentsCollection.get(query) as Document[];
      return results.length > 0 ? results[0] : null;
    } catch (error) {
      console.error('Failed to get document:', error);
      return null;
    }
  }, []);

  return {
    cloudStore,
    createDocument,createFolder,
    getDocument,
    isReady: cloudStore,
  };
}