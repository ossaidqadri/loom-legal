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
      userId: string;
      access: 'viewer' | 'editor';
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

