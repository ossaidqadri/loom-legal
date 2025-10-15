export interface DocumentPage {
  id: string;
  content: any; // TipTap JSON format
  format: 'A4' | 'Letter' | 'Legal' | 'Tabloid';
  pageNumber: number;
}

export interface PageSettings {
  pageSize: 'A4' | 'Letter' | 'Legal' | 'Tabloid' | 'Custom';
  orientation: 'portrait' | 'landscape';
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
  customWidth?: number;
  customHeight?: number;
}

export interface DocumentMeta {
  type: {
    mime: string;
    extension: string;
  };
  size: number;
  preview?: {
    type: 'image' | 'icon';
    url?: string;
    icon?: string;
  };
}

export interface DocumentSharing {
  isShared: boolean;
  sharedWith: Array<{
    userId?: string;
    email: string;
    displayName?: string | null;
    access: 'viewer' | 'editor' | 'owner' | 'signer';
    status: 'active' | 'pending';
    invitedAt: Date | string;
    addedAt?: Date;
  }>;
  settings: {
    allowEditorsShare: boolean;
    editorsCanDownload: boolean;
    viewersCanDownload: boolean;
  };
}

export interface DocumentPermissions {
  canRead: boolean;
  canWrite: boolean;
  canDelete: boolean;
  canShare: boolean;
}

export interface Document {
  _id: string;
  title: string;
  pages: DocumentPage[];
  currentPage: number;
  wordCount: number;
  owner: string; // User ID
  sharing: DocumentSharing;
  permissions: DocumentPermissions;
  location: string; // Folder ID
  parents: string[]; // Folder hierarchy
  tags: string[];
  meta: DocumentMeta;
  pageSettings: PageSettings;
  createdAt: Date;
  updatedAt: Date;
  lastSaved: Date;
}

export interface CollaborationUser {
  userId: string;
  name: string;
  email: string;
  color: string;
  cursor?: {
    position: number;
    selection?: {
      from: number;
      to: number;
    };
  };
  lastSeen: Date;
}

export interface CollaborationSession {
  _id: string;
  documentId: string;
  connectedUsers: CollaborationUser[];
  yjsState: Buffer; // YJS document state for persistence
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DocumentCreateInput {
  title: string;
  format?: 'A4' | 'Letter' | 'Legal' | 'Tabloid';
  folderId?: string;
  initialContent?: any;
  pageSettings?: Partial<PageSettings>;
}

export interface DocumentUpdateInput {
  title?: string;
  pages?: DocumentPage[];
  currentPage?: number;
  wordCount?: number;
  tags?: string[];
  location?: string;
  pageSettings?: Partial<PageSettings>;
}