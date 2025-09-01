export interface FolderMeta {
  fileCount: number;
  color: string;
  icon?: string;
}

export interface FolderPermissions {
  owner: string;
  canRead: boolean;
  canWrite: boolean;
  canDelete: boolean;
  sharedWith?: Array<{
    userId: string;
    access: 'viewer' | 'editor' | 'owner';
    addedAt: Date;
  }>;
}

export interface Folder {
  _id: string;
  name: string;
  tags: string[];
  category: string;
  parents: string[]; // Folder hierarchy
  meta: FolderMeta;
  permissions: FolderPermissions;
  createdAt: Date;
  updatedAt: Date;
}

export interface FolderCreateInput {
  name: string;
  category?: string;
  parentId?: string;
  color?: string;
  icon?: string;
}

export interface FolderUpdateInput {
  name?: string;
  category?: string;
  tags?: string[];
  meta?: Partial<FolderMeta>;
}