export interface UserMeta {
  isPremium: boolean;
  preferences: {
    defaultPageFormat: 'A4' | 'Letter' | 'Legal' | 'Tabloid';
    theme: 'light' | 'dark' | 'auto';
    language: string;
    autoSave: boolean;
    autoSaveInterval: number; // in seconds
  };
  usage: {
    documentsCreated: number;
    storageUsed: number; // in bytes
    collaborationsJoined: number;
  };
}

export interface User {
  _id: string;
  displayName: string;
  email: string;
  photoURL?: string;
  meta: UserMeta;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

export interface UserCreateInput {
  displayName: string;
  email: string;
  photoURL?: string;
}

export interface UserUpdateInput {
  displayName?: string;
  photoURL?: string;
  meta?: Partial<UserMeta>;
}