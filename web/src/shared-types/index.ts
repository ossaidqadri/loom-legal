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

