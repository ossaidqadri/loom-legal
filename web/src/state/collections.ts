import { map, computed, onMount } from "nanostores";
import type { Document, IFolderItem, ChatConversation } from "@shared-types";
import cloudStore from "@/lib/cloudstore";
import { $auth, registerLogoutCleanup } from "./auth";

// Define collection types
export interface Comment {
  id: string;
  documentId: string;
  content: string;
  author: string;
  createdAt: string;
  updatedAt: string;
  range: { from: number; to: number };
  resolved: boolean;
  replies?: Comment[];
}

export interface Analysis {
  id: string;
  documentId: string;
  type: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  metadata: Record<string, any>;
}

export interface SharedWithMeDocument extends Document {
  sharedBy: string;
  sharedAt: string;
  permissions: string;
}

// Unified Collections State
export interface CollectionsState {
  documents: Document[];
  folders: IFolderItem[];
  chats: ChatConversation[];
  comments: Comment[];
  analyses: Analysis[];
  sharedWithMe: SharedWithMeDocument[];
  breadcrumbs: IFolderItem[]; // For folder paths
  isLoading: {
    documents: boolean;
    folders: boolean;
    chats: boolean;
    comments: boolean;
    analyses: boolean;
    sharedWithMe: boolean;
    breadcrumbs: boolean;
  };
  errors: {
    documents: string | null;
    folders: string | null;
    chats: string | null;
    comments: string | null;
    analyses: string | null;
    sharedWithMe: string | null;
    breadcrumbs: string | null;
  };
}

export const $collections = map<CollectionsState>({
  documents: [],
  folders: [],
  chats: [],
  comments: [],
  analyses: [],
  sharedWithMe: [],
  breadcrumbs: [],
  isLoading: {
    documents: true,
    folders: true,
    chats: true,
    comments: true,
    analyses: true,
    sharedWithMe: true,
    breadcrumbs: true,
  },
  errors: {
    documents: null,
    folders: null,
    chats: null,
    comments: null,
    analyses: null,
    sharedWithMe: null,
    breadcrumbs: null,
  },
});

// Watcher references for cleanup
let documentsUnsubscribe: (() => void) | null = null;
let foldersUnsubscribe: (() => void) | null = null;
let chatsUnsubscribe: (() => void) | null = null;
let commentsUnsubscribe: (() => void) | null = null;
let analysesUnsubscribe: (() => void) | null = null;
let sharedWithMeUnsubscribe: (() => void) | null = null;
let breadcrumbsUnsubscribe: (() => void) | null = null;

// Collection initialization functions
function initializeDocumentsWatcher(userId: string) {
  if (typeof documentsUnsubscribe === "function") {
    documentsUnsubscribe();
    documentsUnsubscribe = null;
  }

  try {
    const documentsCollection = cloudStore.collection("documents");
    const query = cloudStore.query
      .orderBy("updatedAt", "DESCENDING")
      .where("owner", "EQUAL", userId)
      .limit(1000);

    documentsUnsubscribe = documentsCollection.watch(
      query,
      (result: { collection: Document[] }) => {
        $collections.setKey("documents", result.collection as Document[]);
        $collections.setKey("isLoading", {
          ...$collections.get().isLoading,
          documents: false,
        });
        $collections.setKey("errors", {
          ...$collections.get().errors,
          documents: null,
        });
      },
    );
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to initialize documents watcher";
    $collections.setKey("errors", {
      ...$collections.get().errors,
      documents: errorMessage,
    });
    $collections.setKey("isLoading", {
      ...$collections.get().isLoading,
      documents: false,
    });
  }
}

function initializeFoldersWatcher(userId: string) {
  if (typeof foldersUnsubscribe === "function") {
    foldersUnsubscribe();
    foldersUnsubscribe = null;
  }

  try {
    const foldersCollection = cloudStore.collection("folders");
    const query = cloudStore.query
      .orderBy("timestamp.updatedAt", "DESCENDING")
      .where("permissions.owner", "EQUAL", userId)
      .limit(999);

    foldersUnsubscribe = foldersCollection.watch(
      query,
      (result: { collection: IFolderItem[] }) => {
        $collections.setKey("folders", result.collection as IFolderItem[]);
        $collections.setKey("isLoading", {
          ...$collections.get().isLoading,
          folders: false,
        });
        $collections.setKey("errors", {
          ...$collections.get().errors,
          folders: null,
        });
      },
    );
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to initialize folders watcher";
    $collections.setKey("errors", {
      ...$collections.get().errors,
      folders: errorMessage,
    });
    $collections.setKey("isLoading", {
      ...$collections.get().isLoading,
      folders: false,
    });
  }
}

function initializeChatsWatcher(userId: string) {
  if (typeof chatsUnsubscribe === "function") {
    chatsUnsubscribe();
    chatsUnsubscribe = null;
  }

  try {
    const chatsCollection = cloudStore.collection("chats");
    const query = cloudStore.query
      .orderBy("updatedAt", "DESCENDING")
      .where("owner", "EQUAL", userId)
      .limit(998);

    chatsUnsubscribe = chatsCollection.watch(
      query,
      (result: { collection: ChatConversation[] }) => {
        $collections.setKey("chats", result.collection as ChatConversation[]);
        $collections.setKey("isLoading", {
          ...$collections.get().isLoading,
          chats: false,
        });
        $collections.setKey("errors", {
          ...$collections.get().errors,
          chats: null,
        });
      },
    );
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to initialize chats watcher";
    $collections.setKey("errors", {
      ...$collections.get().errors,
      chats: errorMessage,
    });
    $collections.setKey("isLoading", {
      ...$collections.get().isLoading,
      chats: false,
    });
  }
}

function initializeCommentsWatcher(userId: string) {
  if (typeof commentsUnsubscribe === "function") {
    commentsUnsubscribe();
    commentsUnsubscribe = null;
  }

  try {
    const commentsCollection = cloudStore.collection("comments");
    // For comments, we want all comments for documents the user has access to
    // Not just comments authored by the user
    // const query = cloudStore.query
    //   .orderBy("timestamp.createdAt", "DESCENDING")
    //   // Get all comments from documents user has access to (would need to check document permissions)
    //   // For now, getting comments associated with user in some way
    //   .where("mentions", "ARRAY.CONTAINS", userId) // Comments where user is mentioned
    //   .orWhere("author", "EQUAL", userId) // OR comments authored by user
    //   .orWhere("documentId", "IN", [/* user's accessible documents */]); // OR comments in user's documents

    // Actually, for the general case, we should let individual components filter appropriately
    // This query should get more general comments that the user has access to
    const query = cloudStore.query
      .orderBy("timestamp.createdAt", "DESCENDING")
      .limit(997);

    commentsUnsubscribe = commentsCollection.watch(
      query,
      (result: { collection: Comment[] }) => {
        // Filter client-side to only include comments the user should see
        const filteredComments = (result.collection as Comment[]).filter(
          (comment) => {
            // User should see: their own comments OR comments they're mentioned in OR comments in documents they have access to
            return (
              comment.author === userId ||
              comment.mentions?.includes(userId) ||
              /* check if user has access to document */ true
            ); // Simplified for now
          },
        );

        $collections.setKey("comments", filteredComments);
        $collections.setKey("isLoading", {
          ...$collections.get().isLoading,
          comments: false,
        });
        $collections.setKey("errors", {
          ...$collections.get().errors,
          comments: null,
        });
      },
    );
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to initialize comments watcher";
    $collections.setKey("errors", {
      ...$collections.get().errors,
      comments: errorMessage,
    });
    $collections.setKey("isLoading", {
      ...$collections.get().isLoading,
      comments: false,
    });
  }
}

function initializeAnalysesWatcher(userId: string) {
  if (typeof analysesUnsubscribe === "function") {
    analysesUnsubscribe();
    analysesUnsubscribe = null;
  }

  try {
    const analysesCollection = cloudStore.collection("analyses");
    const query = cloudStore.query
      .orderBy("createdAt", "DESCENDING")
      .where("owner", "EQUAL", userId)
      .limit(996);

    analysesUnsubscribe = analysesCollection.watch(
      query,
      (result: { collection: Analysis[] }) => {
        $collections.setKey("analyses", result.collection as Analysis[]);
        $collections.setKey("isLoading", {
          ...$collections.get().isLoading,
          analyses: false,
        });
        $collections.setKey("errors", {
          ...$collections.get().errors,
          analyses: null,
        });
      },
    );
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to initialize analyses watcher";
    $collections.setKey("errors", {
      ...$collections.get().errors,
      analyses: errorMessage,
    });
    $collections.setKey("isLoading", {
      ...$collections.get().isLoading,
      analyses: false,
    });
  }
}

function initializeSharedWithMeWatcher(userEmail: string) {
  if (typeof sharedWithMeUnsubscribe === "function") {
    sharedWithMeUnsubscribe();
    sharedWithMeUnsubscribe = null;
  }

  try {
    const documentsCollection = cloudStore.collection("documents");
    const query = cloudStore.query
      .where("sharing.isShared", "EQUAL", true)
      .orderBy("updatedAt", "DESCENDING")
      .limit(995);

    sharedWithMeUnsubscribe = documentsCollection.watch(
      query,
      (result: { collection: Document[] }) => {
        const sharedWithMe = (result.collection as Document[]).filter(
          (doc: Document) => {
            // Only include documents where user is explicitly shared with
            return (
              doc.sharing?.sharedWith?.some(
                (shared: any) =>
                  shared.status === "active" &&
                  ((shared.userId && shared.userId === userEmail) ||
                    (shared.email && shared.email === userEmail)),
              ) && doc.owner !== userEmail
            );
          },
        );

        $collections.setKey(
          "sharedWithMe",
          sharedWithMe as SharedWithMeDocument[],
        );
        $collections.setKey("isLoading", {
          ...$collections.get().isLoading,
          sharedWithMe: false,
        });
        $collections.setKey("errors", {
          ...$collections.get().errors,
          sharedWithMe: null,
        });
      },
    );
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to initialize sharedWithMe watcher";
    $collections.setKey("errors", {
      ...$collections.get().errors,
      sharedWithMe: errorMessage,
    });
    $collections.setKey("isLoading", {
      ...$collections.get().isLoading,
      sharedWithMe: false,
    });
  }
}

function initializeBreadcrumbsWatcher() {
  // This is special - breadcrumbs are dynamic based on folder path
  // We'll handle this separately when needed
  $collections.setKey("isLoading", {
    ...$collections.get().isLoading,
    breadcrumbs: false,
  });
}

// Main initialization function
export function initializeCollectionWatchers() {
  const authState = $auth.get();

  if (!authState.user || authState.isLoading || !cloudStore) {
    // Reset state when not authenticated
    resetCollections();
    return;
  }

  const userId = authState.user.id;
  const userEmail = authState.user.email || "";

  // Initialize all watchers
  initializeDocumentsWatcher(userId);
  initializeFoldersWatcher(userId);
  initializeChatsWatcher(userId);
  initializeCommentsWatcher(userId);
  initializeAnalysesWatcher(userId);
  initializeSharedWithMeWatcher(userEmail);
  initializeBreadcrumbsWatcher();
}

// Cleanup function
export function cleanupCollectionWatchers() {
  // Stop all watchers - check typeof since watch() may return non-function values
  if (typeof documentsUnsubscribe === "function") documentsUnsubscribe();
  if (typeof foldersUnsubscribe === "function") foldersUnsubscribe();
  if (typeof chatsUnsubscribe === "function") chatsUnsubscribe();
  if (typeof commentsUnsubscribe === "function") commentsUnsubscribe();
  if (typeof analysesUnsubscribe === "function") analysesUnsubscribe();
  if (typeof sharedWithMeUnsubscribe === "function") sharedWithMeUnsubscribe();
  if (typeof breadcrumbsUnsubscribe === "function") breadcrumbsUnsubscribe();

  // Clear references
  documentsUnsubscribe = null;
  foldersUnsubscribe = null;
  chatsUnsubscribe = null;
  commentsUnsubscribe = null;
  analysesUnsubscribe = null;
  sharedWithMeUnsubscribe = null;
  breadcrumbsUnsubscribe = null;

  // Reset state
  resetCollections();
}

function resetCollections() {
  $collections.set({
    documents: [],
    folders: [],
    chats: [],
    comments: [],
    analyses: [],
    sharedWithMe: [],
    breadcrumbs: [],
    isLoading: {
      documents: true,
      folders: true,
      chats: true,
      comments: true,
      analyses: true,
      sharedWithMe: true,
      breadcrumbs: true,
    },
    errors: {
      documents: null,
      folders: null,
      chats: null,
      comments: null,
      analyses: null,
      sharedWithMe: null,
      breadcrumbs: null,
    },
  });
}

// Subscribe to auth changes for automatic initialization
// Note: Cleanup is handled explicitly by auth.logout() via registered callback
$auth.subscribe((authState) => {
  if (authState.isAuthenticated && authState.user && !authState.isLoading) {
    // Ensure CloudStore is available before initializing watchers
    if (cloudStore) {
      initializeCollectionWatchers();
    } else {
      console.warn(
        "CloudStore not available, skipping watchers initialization",
      );
    }
  }
});

// Register cleanup to be called before auth state is cleared during logout
registerLogoutCleanup(cleanupCollectionWatchers);

// Individual collection access functions for direct access
export const getDocumentsCollection = () => $collections.get().documents;
export const getFoldersCollection = () => $collections.get().folders;
export const getChatsCollection = () => $collections.get().chats;
export const getCommentsCollection = () => $collections.get().comments;
export const getAnalysesCollection = () => $collections.get().analyses;
export const getSharedWithMeCollection = () => $collections.get().sharedWithMe;

// Computed stores for specific views
export const $recentDocuments = computed($collections, (collections) => {
  return collections?.documents && Array.isArray(collections.documents)
    ? collections.documents
        .slice()
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        )
        .slice(0, 10)
    : [];
});

export const $recentFolders = computed($collections, (collections) => {
  return collections?.folders && Array.isArray(collections.folders)
    ? collections.folders
        .slice()
        .sort(
          (a, b) =>
            new Date(b.timestamp.updatedAt).getTime() -
            new Date(a.timestamp.updatedAt).getTime(),
        )
        .slice(0, 10)
    : [];
});

// Documents in specific folder
export const getDocumentsInFolder = (folderId: string) =>
  computed($collections, (collections) => {
    return collections?.documents && Array.isArray(collections.documents)
      ? collections.documents.filter(
          (doc) => doc.location === folderId || doc.parents?.includes(folderId),
        )
      : [];
  });

// Shared documents for a specific user
export const getSharedWithMeForUser = (userEmail: string) =>
  computed($collections, (collections) => {
    return collections?.sharedWithMe && Array.isArray(collections.sharedWithMe)
      ? collections.sharedWithMe.filter((doc) =>
          doc.sharing?.sharedWith?.some(
            (shared: any) =>
              shared.email === userEmail || shared.userId === userEmail,
          ),
        )
      : [];
  });
