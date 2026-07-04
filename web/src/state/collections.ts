/**
 * Collections state — Firestore real-time watchers
 *
 * Replaces cloudStore.watch() with Firestore onSnapshot() listeners.
 * Maintains the same nanostores/map interface so useStore($collections) calls
 * throughout the app continue to work unchanged.
 *
 * Auth-gated: watchers are initialized when the user is authenticated.
 * Cleanup: watchers are stopped on logout via registerLogoutCleanup().
 */

import type { Document, IFolderItem } from "@shared-types";
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  type QueryDocumentSnapshot,
  type Unsubscribe,
  where,
} from "firebase/firestore";
import { map } from "nanostores";
import {
  userChatsQuery,
  userAnalysesQuery,
} from "@/lib/firebase/paths";
import { toChatConversation } from "@/lib/firebase/converters";
import type { ChatConversation } from "@/shared-types";
import { $auth, registerLogoutCleanup } from "./auth";
import { ensureFirebaseSession } from "@/lib/firebase/auth-client";
import { db } from "@/lib/firebase/client";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Comment {
  id: string;
  documentId: string;
  content: string;
  author: {
    id: string;
    name: string;
    email?: string;
    avatar?: string;
  };
  range: { from: number; to: number };
  resolved: boolean;
  replies?: Array<{
    id: string;
    commentId: string;
    content: string;
    author: { id: string; name: string; email?: string; avatar?: string };
    timestamp: { createdAt: string; updatedAt: string };
  }>;
  suggestions?: Array<{
    id: string;
    type: string;
    originalText: string;
    suggestedText: string;
    accepted: boolean;
  }>;
  timestamp: { createdAt: string; updatedAt: string };
}

export interface Analysis {
  id: string;
  documentId: string;
  userId: string;
  perspective: string;
  contractType: string;
  selectedText: string;
  riskScore: number;
  summary: string;
  redFlags: Array<{
    flagged_text: string;
    reason: string;
    severity: string;
  }>;
  greenFlags: Array<{
    flagged_text: string;
    reason: string;
    severity: string;
  }>;
  timestamp: { createdAt: string };
}

export interface SharedWithMeDocument extends Document {
  sharedBy: string;
  sharedAt: string;
  permissions: string;
}

export interface CollectionsState {
  documents: Document[];
  folders: IFolderItem[];
  chats: ChatConversation[];
  comments: Comment[];
  analyses: Analysis[];
  sharedWithMe: SharedWithMeDocument[];
  breadcrumbs: IFolderItem[];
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
  pagination: {
    documents: {
      lastDoc: QueryDocumentSnapshot | null;
      hasMore: boolean;
    };
    folders: {
      lastDoc: QueryDocumentSnapshot | null;
      hasMore: boolean;
    };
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
  pagination: {
    documents: { lastDoc: null, hasMore: false },
    folders: { lastDoc: null, hasMore: false },
  },
});

// ---------------------------------------------------------------------------
// Watcher references (for cleanup)
// ---------------------------------------------------------------------------

let documentsUnsubscribe: Unsubscribe | null = null;
let foldersUnsubscribe: Unsubscribe | null = null;
let chatsUnsubscribe: Unsubscribe | null = null;
let commentsUnsubscribe: Unsubscribe | null = null;
let analysesUnsubscribe: Unsubscribe | null = null;
let sharedWithMeUnsubscribe: Unsubscribe | null = null;
let breadcrumbsUnsubscribe: Unsubscribe | null = null;

// ---------------------------------------------------------------------------
// Helper to set loading/error state
// ---------------------------------------------------------------------------

function setLoading(key: keyof CollectionsState["isLoading"], value: boolean) {
  $collections.setKey("isLoading", {
    ...$collections.get().isLoading,
    [key]: value,
  });
}

function setError(key: keyof CollectionsState["errors"], error: string | null) {
  $collections.setKey("errors", { ...$collections.get().errors, [key]: error });
}

// ---------------------------------------------------------------------------
// Watcher initializers
// ---------------------------------------------------------------------------

function initializeDocumentsWatcher(userId: string): void {
  if (documentsUnsubscribe) documentsUnsubscribe();

  // Use limit(21) — fetch one extra to determine if there's a next page
  const PAGE_SIZE = 20;
  const q = query(
    collection(db, "users", userId, "documents"),
    where("owner", "==", userId),
    orderBy("updatedAt", "desc"),
    limit(PAGE_SIZE + 1),
  );

  documentsUnsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const docs = snapshot.docs;
      const hasMore = docs.length > PAGE_SIZE;
      if (hasMore) docs.pop();

      const items = docs.map(
        (d) => ({ _id: d.id, ...d.data() }) as Document,
      );
      $collections.setKey("documents", items);
      $collections.setKey("pagination", {
        ...$collections.get().pagination,
        documents: {
          lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
          hasMore,
        },
      });
      setLoading("documents", false);
      setError("documents", null);
    },
    (error) => {
      console.error("[Collections] documents watcher error:", error);
      setError("documents", error.message);
      setLoading("documents", false);
    },
  );
}

function initializeFoldersWatcher(userId: string): void {
  if (foldersUnsubscribe) foldersUnsubscribe();

  const PAGE_SIZE = 20;
  const q = query(
    collection(db, "users", userId, "folders"),
    where("permissions.owner", "==", userId),
    orderBy("timestamp.updatedAt", "desc"),
    limit(PAGE_SIZE + 1),
  );

  foldersUnsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const docs = snapshot.docs;
      const hasMore = docs.length > PAGE_SIZE;
      if (hasMore) docs.pop();

      const folders = docs.map(
        (d) => ({ id: d.id, ...d.data() }) as IFolderItem,
      );
      $collections.setKey("folders", folders);
      $collections.setKey("pagination", {
        ...$collections.get().pagination,
        folders: {
          lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
          hasMore,
        },
      });
      setLoading("folders", false);
      setError("folders", null);
    },
    (error) => {
      console.error("[Collections] folders watcher error:", error);
      setError("folders", error.message);
      setLoading("folders", false);
    },
  );
}

function initializeChatsWatcher(userId: string): void {
  if (chatsUnsubscribe) chatsUnsubscribe();

  const q = userChatsQuery(userId);

  chatsUnsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const chats = snapshot.docs.map((d) => toChatConversation(d));
      $collections.setKey("chats", chats);
      setLoading("chats", false);
      setError("chats", null);
    },
    (error) => {
      console.error("[Collections] chats watcher error:", error);
      setError("chats", error.message);
      setLoading("chats", false);
    },
  );
}

function initializeCommentsWatcher(): void {
  if (commentsUnsubscribe) commentsUnsubscribe();

  // Comments are scoped to documents client-side; start with a general watcher
  // that loads all comments. Individual components filter by documentId.
  const q = query(
    collection(db, "comments"),
    orderBy("timestamp.createdAt", "desc"),
  );

  commentsUnsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const allComments = snapshot.docs.map(
        (d) => ({ id: d.id, ...d.data() }) as Comment,
      );
      $collections.setKey("comments", allComments);
      setLoading("comments", false);
      setError("comments", null);
    },
    (error) => {
      console.error("[Collections] comments watcher error:", error);
      setError("comments", error.message);
      setLoading("comments", false);
    },
  );
}

function initializeAnalysesWatcher(userId: string): void {
  if (analysesUnsubscribe) analysesUnsubscribe();

  const q = userAnalysesQuery(userId);

  analysesUnsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const analyses = snapshot.docs.map(
        (d) => ({ id: d.id, ...d.data() }) as Analysis,
      );
      $collections.setKey("analyses", analyses);
      setLoading("analyses", false);
      setError("analyses", null);
    },
    (error) => {
      console.error("[Collections] analyses watcher error:", error);
      setError("analyses", error.message);
      setLoading("analyses", false);
    },
  );
}

function initializeSharedWithMeWatcher(): void {
  if (sharedWithMeUnsubscribe) sharedWithMeUnsubscribe();

  // The legacy CloudStore-era query fetched every shared document and filtered
  // client-side. Firestore rules cannot authorize that query per user, so keep
  // this loaded-empty until the sharing schema exposes a queryable per-user key.
  $collections.setKey("sharedWithMe", []);
  setLoading("sharedWithMe", false);
  setError("sharedWithMe", null);
}

function initializeBreadcrumbsWatcher(): void {
  // Breadcrumbs are computed dynamically from folder path
  // Set to loaded immediately (no watcher needed)
  setLoading("breadcrumbs", false);
}

// ---------------------------------------------------------------------------
// Main initialization
// ---------------------------------------------------------------------------

export async function initializeCollectionWatchers(): Promise<void> {
  const authState = $auth.get();

  if (!authState.user || authState.isLoading || !authState.isAuthenticated) {
    resetCollections();
    return;
  }

  // Ensure Firebase Auth session is established before querying Firestore.
  // Without this, auth.currentUser can be null if Clerk auth resolved but
  // signInWithCustomToken hasn't completed yet — causing "insufficient permissions".
  try {
    await ensureFirebaseSession();
  } catch (err) {
    console.error("[Collections] Firebase session failed:", err);
    resetCollections();
    return;
  }

  const userId = authState.user.id;

  initializeDocumentsWatcher(userId);
  initializeFoldersWatcher(userId);
  initializeChatsWatcher(userId);
  initializeCommentsWatcher();
  initializeAnalysesWatcher(userId);
  initializeSharedWithMeWatcher();
  initializeBreadcrumbsWatcher();
}

// ---------------------------------------------------------------------------
// Cleanup
// ---------------------------------------------------------------------------

export function cleanupCollectionWatchers(): void {
  documentsUnsubscribe?.();
  foldersUnsubscribe?.();
  chatsUnsubscribe?.();
  commentsUnsubscribe?.();
  analysesUnsubscribe?.();
  sharedWithMeUnsubscribe?.();
  breadcrumbsUnsubscribe?.();

  documentsUnsubscribe = null;
  foldersUnsubscribe = null;
  chatsUnsubscribe = null;
  commentsUnsubscribe = null;
  analysesUnsubscribe = null;
  sharedWithMeUnsubscribe = null;
  breadcrumbsUnsubscribe = null;

  resetCollections();
}

// ---------------------------------------------------------------------------
// Reset state
// ---------------------------------------------------------------------------

function resetCollections(): void {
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
    pagination: {
      documents: { lastDoc: null, hasMore: false },
      folders: { lastDoc: null, hasMore: false },
    },
  });
}

// ---------------------------------------------------------------------------
// Auth subscription — auto-initialize on sign-in
// ---------------------------------------------------------------------------

$auth.subscribe((authState) => {
  if (authState.isAuthenticated && authState.user && !authState.isLoading) {
    void initializeCollectionWatchers();
  } else {
    cleanupCollectionWatchers();
  }
});

registerLogoutCleanup(cleanupCollectionWatchers);

// ---------------------------------------------------------------------------
// Derived / computed stores
// ---------------------------------------------------------------------------

/** Recent documents (top 10, sorted by updatedAt) */
export function getRecentDocuments() {
  return map(
    $collections
      .get()
      .documents.slice()
      .sort(
        (a, b) =>
          new Date(b.updatedAt as unknown as string).getTime() -
          new Date(a.updatedAt as unknown as string).getTime(),
      )
      .slice(0, 10),
  );
}

/** Documents in a specific folder */
export function getDocumentsInFolder(folderId: string) {
  return map(
    $collections
      .get()
      .documents.filter(
        (doc) =>
          doc.location === folderId ||
          (doc.parents as string[])?.includes(folderId),
      ),
  );
}
