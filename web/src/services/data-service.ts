// Unified Data Service for fetching real data from APIs
import { folderAPI } from './folder-api';
import { documentAPI } from './document-api';

export class DataService {
  
  // Get home page data (folders and documents)
  async getHomeData() {
    try {
      const [foldersResult, documentsResult] = await Promise.all([
        folderAPI.getFolders(),
        documentAPI.getDocuments()
      ]);

      // Transform to match existing UI expectations
      const folders = foldersResult.success ? foldersResult.data?.documents || [] : [];
      const documents = documentsResult.success ? documentsResult.data?.documents || [] : [];

      // Convert to format expected by UI components
      const transformedFolders = folders.map((folder: any) => ({
        id: folder._id,
        name: folder.name,
        itemCount: folder.itemCount || 0,
        createdAt: folder.createdAt,
        updatedAt: folder.updatedAt,
        permissions: {
          owner: folder.owner,
          sharedWith: folder.sharing?.sharedWith || []
        }
      }));

      const transformedDocuments = documents.map((doc: any) => ({
        id: doc._id,
        name: doc.title,
        type: 'document',
        size: `${doc.pages?.length || 1} pages`,
        lastModified: doc.updatedAt,
        owner: doc.owner,
        sharing: doc.sharing
      }));

      return {
        success: true,
        folders: transformedFolders,
        files: transformedDocuments
      };
      
    } catch (error) {
      console.error('Failed to fetch home data:', error);
      return {
        success: false,
        folders: [],
        files: [],
        error: error instanceof Error ? error.message : 'Failed to fetch data'
      };
    }
  }

  // Get folder data by ID
  async getFolderData(folderId: string) {
    try {
      const [documentsResult] = await Promise.all([
        documentAPI.getDocuments(folderId)
      ]);

      const documents = documentsResult.success ? documentsResult.data?.documents || [] : [];

      const transformedDocuments = documents.map((doc: any) => ({
        id: doc._id,
        name: doc.title,
        type: 'document',
        size: `${doc.pages?.length || 1} pages`,
        lastModified: doc.updatedAt,
        owner: doc.owner,
        sharing: doc.sharing
      }));

      return {
        success: true,
        files: transformedDocuments
      };
      
    } catch (error) {
      console.error('Failed to fetch folder data:', error);
      return {
        success: false,
        files: [],
        error: error instanceof Error ? error.message : 'Failed to fetch folder data'
      };
    }
  }

  // Get document data by ID
  async getDocumentData(documentId: string) {
    try {
      const result = await documentAPI.getDocument(documentId);
      
      if (result.success && result.data) {
        return {
          success: true,
          document: result.data
        };
      } else {
        return {
          success: false,
          error: result.error || 'Document not found'
        };
      }
      
    } catch (error) {
      console.error('Failed to fetch document data:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch document data'
      };
    }
  }
}

export const dataService = new DataService();