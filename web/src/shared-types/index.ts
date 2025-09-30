/**
 * Centralized type exports for the entire application
 * Import from here to access all shared types
 */

// Core types
export type {
  IUser,
  IUserProfile,
  IBackendUser,
  IMongoUser,
  IBackendSubscription,
  IUserPreferences,
  IUserStats,
  IUserOrganization,
  IUserSubscription,
  IUserPermissions,
  ISharedWithItem,
} from './core/user';

export type {
  ITimestamp,
  IFolderMetadata,
  IFolderPermissions,
  IFolderItem,
  IFilePreview,
  IFileMetadata,
  IFileSharing,
  IFileItem,
  ICollection,
  IQuickAccessCollections,
  IBreadcrumbItem,
  SortField,
  SortDirection,
  ISortConfig,
} from './core/file-system';

export type {
  IComment,
  ICommentReply,
  ICommentSuggestion,
  ICommentThread,
  ICommentSelection,
  ICommentCreateInput,
  ICommentReplyInput,
  ICommentUpdateInput,
  ICommentEvent,
} from './core/comments';

export type {
  IAnalysis,
  IAnalysisCreateInput,
  IRedFlag,
  IGreenFlag,
} from './core/analysis';

// API types
export type {
  IAuthTokens,
  ILoginCredentials,
  ISignUpData,
  IAuthResponse,
  IBackendAuthResponse,
  IAuthState,
  IPasswordResetRequest,
  IPasswordChangeRequest,
  IEmailVerificationRequest,
  IRegisterRequest,
  ITokenRefreshRequest,
  IBackendTokenRefreshRequest,
  IApiError,
} from './api/auth';

export type {
  IDocumentPage,
  ILegalDocument,
  IDocumentCreateRequest,
  IDocumentUpdateRequest,
  IDocumentShareRequest,
  IDocumentCollaborationEvent,
  IDocumentVersion,
} from './api/document';

// CloudStore Document type
export interface Document {
  _id: string;
  title: string;
  pages: Array<{
    id: string;
    content: any;
    format: string;
    pageNumber: number;
  }>;
  currentPage: number;
  wordCount: number;
  owner: string;
  sharing: {
    isShared: boolean;
    sharedWith: Array<{
      email: string;
      userId?: string;
      displayName?: string;
      access: 'viewer' | 'editor' | 'signer';
      status: 'active' | 'pending';
      invitedAt: Date | string;
    }>;
  };
  permissions: {
    canRead: boolean;
    canWrite: boolean;
    canDelete: boolean;
    canShare: boolean;
  };
  location: string;
  parents: string[];
  tags: string[];
  meta: {
    type: {
      mime: string;
      extension: string;
    };
    size: number;
  };
  pageSettings?: any;
  signatures?: Array<{
    id: string;
    dataUrl: string;
    position: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
    signedBy: {
      userId: string;
      name: string;
      email?: string;
    };
    signedAt: Date | string;
    status: 'placed' | 'verified';
  }>;
  signatureRequests?: Array<{
    id: string;
    email: string;
    userId?: string;
    requestedBy: string;
    status: 'pending' | 'signed' | 'declined';
    requestedAt: Date | string;
    message?: string;
  }>;
  createdAt: Date | string;
  updatedAt: Date | string;
  lastSaved: Date | string;
}

export interface DocumentCreateInput {
  title?: string;
  initialContent?: any;
  format?: string;
  folderId?: string;
  pageSettings?: any;
}

// UI types
export type {
  IMenuAction,
  ILoadingState,
  IErrorState,
  IPaginationConfig,
  ISearchConfig,
  IModalState,
  IConfirmationDialog,
  INotification,
  IToast,
  SettingsSection,
  ISettingsState,
  IDialogState,
  SearchResultType,
  ISearchResult,
  ISearchState,
  ILanguage,
  ICyclingTextState,
} from './ui/common';

// Utility functions
export {
  transformBackendUserToUser,
  transformBackendUserToUserProfile,
  transformBackendSubscription,
  extractObjectId,
  extractDateString,
} from './utils/transforms';

