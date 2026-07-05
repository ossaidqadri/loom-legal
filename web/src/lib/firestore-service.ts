/**
 * Firestore Service — replaces CloudStore CRUD operations
 *
 * Uses the Firebase Modular SDK (v9+).
 * Multi-tenancy is handled by Firestore Security Rules using Clerk userId as owner.
 * All operations are direct SDK calls — no wrapper around a singleton.
 *
 * Real-time watching is handled separately in state/collections.ts using onSnapshot().
 * This file handles only CRUD operations (create, get, update, delete).
 */

import type {
  Document,
  IAnalysis,
  IAnalysisCreateInput,
  IComment,
  ICommentCreateInput,
  ICommentReply,
  IFolderItem,
} from "@shared-types";
import {
  type DocumentData,
  type DocumentSnapshot,
  type QueryConstraint,
  type QueryDocumentSnapshot,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  where,
  writeBatch,
  collectionGroup,
} from "firebase/firestore";
import { nanoid } from "nanoid";
import { toChatMessage } from "@/lib/firebase/converters";
import {
  userDocumentsRef,
  userFoldersRef,
  userChatsRef,
  userChatMessagesRef,
  userAnalysesRef,
} from "@/lib/firebase/paths";
import type { ChatConversation } from "@/shared-types";
import { db } from "./firebase";
import { ensureFirebaseSession } from "./firebase/auth-client";
import { auth } from "./firebase/client";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Convert a Firestore doc snapshot to a typed object with the doc id as `_id`. */
function snapToDoc<T extends DocumentData>(
  snap: DocumentSnapshot<T>,
): (T & { _id: string }) | null {
  if (!snap.exists()) return null;
  return { _id: snap.id, ...snap.data() } as T & { _id: string };
}

async function requireFirebaseUser(): Promise<string> {
  if (typeof window !== "undefined" && !auth.currentUser) {
    await ensureFirebaseSession();
  }

  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error("Cannot access Firestore before Firebase Auth is ready");
  }

  return uid;
}

/** Convert a Firestore query snapshot to a typed array with doc ids. */
// ---------------------------------------------------------------------------
// Document operations
// ---------------------------------------------------------------------------

/**
 * Get a single document by ID.
 * Returns null if not found or on error.
 */
export async function getDocument(id: string): Promise<Document | null> {
  try {
    if (typeof window !== "undefined") {
      const response = await fetch(`/api/documents/${id}`, {
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        return null;
      }

      const payload = (await response.json()) as {
        success?: boolean;
        data?: Document;
      };

      return payload.success && payload.data ? payload.data : null;
    }

    const uid = await requireFirebaseUser();
    const snap = await getDoc(userDocumentsRef(uid, id));
    return snapToDoc<Document>(snap);
  } catch (error) {
    console.error("[Firestore] getDocument error:", error);
    return null;
  }
}

/**
 * Create a new document.
 * Returns the generated document ID.
 */
type CreateDocumentInput = Partial<
  Omit<Document, "_id" | "createdAt" | "updatedAt" | "lastSaved">
> & {
  _id?: string;
  folderId?: string;
  format?: string;
  initialContent?: unknown;
  title: string;
};

export async function createDocument(
  data: CreateDocumentInput,
): Promise<string | null> {
  try {
    const response = await fetch("/api/documents", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Failed to create document: ${response.status}`);
    }

    const payload = (await response.json()) as {
      success?: boolean;
      id?: string;
    };

    return payload.success && payload.id ? payload.id : null;
  } catch (error) {
    console.error("[Firestore] createDocument error:", error);
    return null;
  }
}

export async function createDocumentFromTemplate(data: {
  templateId: string;
  folderId?: string | null;
}): Promise<string | null> {
  try {
    const response = await fetch("/api/documents/from-template", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Failed to create document from template: ${response.status}`);
    }

    const payload = (await response.json()) as {
      success?: boolean;
      id?: string;
    };

    return payload.success && payload.id ? payload.id : null;
  } catch (error) {
    console.error("[Firestore] createDocumentFromTemplate error:", error);
    return null;
  }
}

/**
 * Update an existing document. Merges fields.
 * Returns true on success.
 */
export async function updateDocument(
  id: string,
  updates: Partial<Document>,
): Promise<boolean> {
  try {
    const uid = await requireFirebaseUser();
    await updateDoc(userDocumentsRef(uid, id), {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
    return true;
  } catch (error) {
    console.error("[Firestore] updateDocument error:", error);
    return false;
  }
}

/**
 * Delete a document by ID.
 * Returns true on success.
 */
export async function deleteDocument(id: string): Promise<boolean> {
  if (!id) return false;
  try {
    const snap = await getDocs(query(collectionGroup(db, "documents"), where("__name__", "==", id), limit(1)));
    if (snap.empty) return false;
    await deleteDoc(snap.docs[0].ref);
    return true;
  } catch (error) {
    console.error("[Firestore] deleteDocument error:", error);
    return false;
  }
}

// ---------------------------------------------------------------------------
// Paginated document queries
// ---------------------------------------------------------------------------

export interface DocumentQueryOptions {
  /** Filter to documents at a specific parent folder (location field). */
  parentId?: string;
  /** Filter to documents owned by a specific user (defaults to current user). */
  ownerId?: string;
  /** Sort field. Defaults to "updatedAt". */
  orderBy?: "updatedAt" | "name" | "createdAt";
  /** Sort direction. Defaults to "desc". */
  orderDirection?: "asc" | "desc";
  /** Number of documents per page. Defaults to 20. */
  limit?: number;
  /** Cursor — pass the last known DocumentSnapshot to startAfter for pagination. */
  cursor?: QueryDocumentSnapshot<DocumentData>;
}

export interface PaginatedDocumentsResult {
  documents: Document[];
  lastDoc: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}

/**
 * Fetch documents with cursor-based pagination.
 * All filtering/sorting happens at Firestore level — no client-side filtering.
 *
 * @example
 * const { documents, lastDoc, hasMore } = await getDocuments({ parentId: userId, limit: 20 });
 * // Next page:
 * const next = await getDocuments({ parentId: userId, limit: 20, cursor: lastDoc });
 */
export async function getDocuments(
  options: DocumentQueryOptions = {},
): Promise<PaginatedDocumentsResult> {
  const uid = await requireFirebaseUser();
  const constraints: QueryConstraint[] = [];

  if (options.ownerId !== undefined) {
    constraints.push(where("owner", "==", options.ownerId));
  } else {
    constraints.push(where("owner", "==", uid));
  }

  if (options.parentId !== undefined) {
    constraints.push(where("location", "==", options.parentId));
  }

  const orderField = options.orderBy ?? "updatedAt";
  const orderDir = options.orderDirection ?? "desc";
  constraints.push(orderBy(orderField, orderDir));

  const pageLimit = options.limit ?? 20;
  constraints.push(limit(pageLimit + 1)); // Fetch one extra to determine hasMore

  if (options.cursor) {
    constraints.push(startAfter(options.cursor));
  }

  const q = query(userDocumentsCollectionRef(uid), ...constraints);
  const snapshot = await getDocs(q);
  const docs = snapshot.docs;

  const hasMore = docs.length > pageLimit;
  if (hasMore) docs.pop(); // Remove the extra item

  return {
    documents: docs.map((d) => ({ _id: d.id, ...d.data() } as Document)),
    lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
    hasMore,
  };
}

/**
 * Fetch recent documents for a user. Convenience method for Quick Access.
 * Returns all recent docs sorted by updatedAt desc, limited to `limit`.
 */
export async function getRecentDocuments(
  limitCount: number = 20,
): Promise<Document[]> {
  const result = await getDocuments({ limit: limitCount });
  return result.documents;
}

// ---------------------------------------------------------------------------
// Paginated folder queries
// ---------------------------------------------------------------------------

export interface FolderQueryOptions {
  /** Filter to folders that are direct children of this parent (parents array contains parentId). */
  parentId?: string;
  /** Filter to folders owned by a specific user (defaults to current user). */
  ownerId?: string;
  /** Sort field. Defaults to "timestamp.updatedAt". */
  orderBy?: "timestamp.updatedAt" | "name";
  /** Sort direction. Defaults to "desc". */
  orderDirection?: "asc" | "desc";
  /** Number of folders per page. Defaults to 20. */
  limit?: number;
  /** Cursor for pagination. */
  cursor?: QueryDocumentSnapshot<DocumentData>;
}

export interface PaginatedFoldersResult {
  folders: IFolderItem[];
  lastDoc: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}

/**
 * Fetch folders with cursor-based pagination.
 * All filtering/sorting happens at Firestore level.
 */
export async function getFolders(
  options: FolderQueryOptions = {},
): Promise<PaginatedFoldersResult> {
  const uid = await requireFirebaseUser();
  const constraints: QueryConstraint[] = [];

  if (options.ownerId !== undefined) {
    constraints.push(where("permissions.owner", "==", options.ownerId));
  } else {
    constraints.push(where("permissions.owner", "==", uid));
  }

  if (options.parentId !== undefined) {
    constraints.push(where("parents", "array-contains", options.parentId));
  }

  const orderField = options.orderBy ?? "timestamp.updatedAt";
  const orderDir = options.orderDirection ?? "desc";
  constraints.push(orderBy(orderField, orderDir));

  const pageLimit = options.limit ?? 20;
  constraints.push(limit(pageLimit + 1));

  if (options.cursor) {
    constraints.push(startAfter(options.cursor));
  }

  const q = query(userFoldersCollectionRef(uid), ...constraints);
  const snapshot = await getDocs(q);
  const docs = snapshot.docs;

  const hasMore = docs.length > pageLimit;
  if (hasMore) docs.pop();

  return {
    folders: docs.map((d) => ({ id: d.id, ...d.data() } as IFolderItem)),
    lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
    hasMore,
  };
}

/**
 * Duplicate a document with a new ID and "(Copy)" suffix on title.
 * Returns the new document ID, or null on error.
 */
export async function duplicateDocument(
  originalId: string,
  newTitle?: string,
): Promise<string | null> {
  try {
    const uid = await requireFirebaseUser();
    const original = await getDocument(originalId);
    if (!original) return null;

    const newId = nanoid();
    const now = new Date().toISOString();
    await setDoc(userDocumentsRef(uid, newId), {
      ...original,
      _id: newId,
      title: newTitle ?? `${original.title} (Copy)`,
      createdAt: now,
      updatedAt: now,
      lastSaved: now,
    });
    return newId;
  } catch (error) {
    console.error("[Firestore] duplicateDocument error:", error);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Folder operations
// ---------------------------------------------------------------------------

export async function getFolder(id: string): Promise<IFolderItem | null> {
  try {
    const uid = await requireFirebaseUser();
    const snap = await getDoc(userFoldersRef(uid, id));
    return snapToDoc<IFolderItem>(snap);
  } catch (error) {
    console.error("[Firestore] getFolder error:", error);
    return null;
  }
}

type CreateFolderInput = Partial<Omit<IFolderItem, "id">> & {
  id?: string;
  folderId?: string;
  name: string;
  category: string;
};

export async function createFolder(
  data: CreateFolderInput,
): Promise<string | null> {
  try {
    const owner = await requireFirebaseUser();
    const id = data.id || nanoid();
    const now = new Date().toISOString();
    const parentFolder = data.folderId ?? data.parents?.at(-1) ?? owner;
    const { folderId: _folderId, ...folderData } = data;
    await setDoc(userFoldersRef(owner, id), {
      ...folderData,
      id,
      parents: data.parents?.length ? data.parents : [parentFolder],
      tags: data.tags ?? [],
      meta: data.meta ?? {
        fileCount: 0,
        color: "#64748b",
      },
      permissions: data.permissions ?? {
        owner,
        canRead: true,
        canWrite: true,
        canDelete: true,
        canShare: true,
        sharedWith: [],
      },
      timestamp: {
        createdAt: now,
        updatedAt: now,
      },
    });
    return id;
  } catch (error) {
    console.error("[Firestore] createFolder error:", error);
    return null;
  }
}

export async function updateFolder(
  id: string,
  updates: Partial<IFolderItem>,
): Promise<boolean> {
  try {
    const uid = await requireFirebaseUser();
    await updateDoc(userFoldersRef(uid, id), {
      ...updates,
      "timestamp.updatedAt": new Date().toISOString(),
    });
    return true;
  } catch (error) {
    console.error("[Firestore] updateFolder error:", error);
    return false;
  }
}

export async function deleteFolder(id: string): Promise<boolean> {
  if (!id) return false;
  try {
    const snap = await getDocs(query(collectionGroup(db, "folders"), where("__name__", "==", id), limit(1)));
    if (snap.empty) return false;
    await deleteDoc(snap.docs[0].ref);
    return true;
  } catch (error) {
    console.error("[Firestore] deleteFolder error:", error);
    return false;
  }
}

export async function duplicateFolder(
  originalId: string,
  newName?: string,
): Promise<string | null> {
  try {
    const uid = await requireFirebaseUser();
    const original = await getFolder(originalId);
    if (!original) return null;

    const newId = nanoid();
    const now = new Date().toISOString();
    await setDoc(userFoldersRef(uid, newId), {
      ...original,
      id: newId,
      name: newName ?? `${original.name} (Copy)`,
      timestamp: { createdAt: now, updatedAt: now },
    });
    return newId;
  } catch (error) {
    console.error("[Firestore] duplicateFolder error:", error);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Chat operations
// ---------------------------------------------------------------------------

export async function getChat(id: string): Promise<ChatConversation | null> {
  try {
    const uid = await requireFirebaseUser();

    const [chatSnap, messagesSnap] = await Promise.all([
      getDoc(userChatsRef(uid, id)),
      getDocs(userChatMessagesRef(uid, id)),
    ]);

    if (!chatSnap.exists()) return null;

    const data = chatSnap.data();
    return {
      id: chatSnap.id,
      title: typeof data.title === "string" ? data.title : "New Chat",
      ownerId: typeof data.ownerId === "string" ? data.ownerId : "",
      preview: typeof data.preview === "string" ? data.preview : "",
      starred: Boolean(data.starred),
      tags: Array.isArray(data.tags)
        ? data.tags.filter((tag): tag is string => typeof tag === "string")
        : [],
      sourceFileIds: Array.isArray(data.sourceFileIds)
        ? data.sourceFileIds.filter(
            (fileId): fileId is string => typeof fileId === "string",
          )
        : [],
      createdAt: data.createdAt ?? new Date(),
      updatedAt: data.updatedAt ?? new Date(),
      lastMessageAt: data.lastMessageAt ?? null,
      messageCount:
        typeof data.messageCount === "number"
          ? data.messageCount
          : messagesSnap.size,
      messages: messagesSnap.docs.map((messageSnap) =>
        toChatMessage(messageSnap),
      ),
    };
  } catch (error) {
    console.error("[Firestore] getChat error:", error);
    return null;
  }
}

export async function createChat(
  data: Pick<ChatConversation, "title" | "ownerId"> &
    Partial<
      Omit<
        ChatConversation,
        "id" | "title" | "ownerId" | "createdAt" | "updatedAt"
      >
    > & {
      id?: string;
    },
): Promise<string | null> {
  try {
    const uid = await requireFirebaseUser();
    if (data.ownerId !== uid) {
      throw new Error("Cannot create a chat for a different Firebase user");
    }

    const id = data.id || nanoid();
    await setDoc(userChatsRef(uid, id), {
      title: data.title,
      ownerId: uid,
      preview: data.preview ?? "",
      starred: data.starred ?? false,
      tags: data.tags ?? [],
      sourceFileIds: data.sourceFileIds ?? [],
      messageCount: data.messageCount ?? 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastMessageAt: data.lastMessageAt ?? null,
    });
    return id;
  } catch (error) {
    console.error("[Firestore] createChat error:", error);
    return null;
  }
}

export async function updateChat(
  id: string,
  updates: Partial<
    Omit<ChatConversation, "id" | "ownerId" | "createdAt" | "updatedAt">
  >,
): Promise<boolean> {
  try {
    const uid = await requireFirebaseUser();

    await updateDoc(userChatsRef(uid, id), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    console.error("[Firestore] updateChat error:", error);
    return false;
  }
}

export async function deleteChat(id: string): Promise<boolean> {
  try {
    const uid = await requireFirebaseUser();

    const existingMessages = await getDocs(userChatMessagesRef(uid, id));
    const batch = writeBatch(db);

    existingMessages.docs.forEach((messageSnap) => {
      batch.delete(messageSnap.ref);
    });

    batch.delete(userChatsRef(uid, id));
    await batch.commit();
    return true;
  } catch (error) {
    console.error("[Firestore] deleteChat error:", error);
    return false;
  }
}

type ChatThreadMessageInput = {
  id: string;
  role: "user" | "assistant";
  parts: Array<{ type: string; text?: string }>;
};

function extractMessageText(message: ChatThreadMessageInput): string {
  const textPart = message.parts.find((part) => part.type === "text");
  return textPart && typeof textPart.text === "string" ? textPart.text : "";
}

export async function saveChatThread(
  chatId: string,
  messages: ChatThreadMessageInput[],
): Promise<boolean> {
  try {
    const uid = await requireFirebaseUser();

    const batch = writeBatch(db);
    const existingMessages = await getDocs(userChatMessagesRef(uid, chatId));

    existingMessages.docs.forEach((messageSnap) => {
      batch.delete(messageSnap.ref);
    });

    messages.forEach((message, index) => {
      const messageRef = doc(userChatMessagesRef(uid, chatId), message.id);
      batch.set(messageRef, {
        chatId,
        role: message.role,
        content: extractMessageText(message),
        sequence: index,
        createdAt: serverTimestamp(),
      });
    });

    const firstUserMessage = messages.find(
      (message) => message.role === "user",
    );
    const firstText = firstUserMessage
      ? extractMessageText(firstUserMessage)
      : "";
    const words = firstText.trim().split(/\s+/).filter(Boolean);
    const title =
      firstText.trim().length === 0
        ? "New Chat"
        : words.length <= 3
          ? firstText.trim()
          : `${words.slice(0, 3).join(" ")}...`;

    const preview =
      firstText.slice(0, 120) + (firstText.length > 120 ? "..." : "");

    batch.set(
      userChatsRef(uid, chatId),
      {
        title,
        preview,
        messageCount: messages.length,
        lastMessageAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    await batch.commit();
    return true;
  } catch (error) {
    console.error("[Firestore] saveChatThread error:", error);
    return false;
  }
}

// ---------------------------------------------------------------------------
// Comment operations
// ---------------------------------------------------------------------------

export async function createComment(
  data: ICommentCreateInput,
  authorId: string,
  authorName: string,
  authorEmail: string,
  authorPhotoURL?: string | null,
): Promise<string | null> {
  try {
    const id = nanoid();
    const timestamp = new Date().toISOString();

    const newComment: IComment = {
      id,
      documentId: data.documentId,
      content: data.content,
      author: {
        id: authorId,
        name: authorName,
        email: authorEmail,
        avatar: authorPhotoURL,
      },
      range: data.range,
      resolved: false,
      replies: [],
      suggestions: data.suggestions?.map((s) => ({
        ...s,
        id: nanoid(),
        accepted: false,
      })),
      timestamp: { createdAt: timestamp, updatedAt: timestamp },
    };

    await setDoc(doc(db, "comments", id), newComment);
    return id;
  } catch (error) {
    console.error("[Firestore] createComment error:", error);
    return null;
  }
}

export async function addReplyToComment(
  commentId: string,
  reply: Omit<ICommentReply, "id" | "commentId" | "timestamp">,
  existingComment: IComment,
): Promise<boolean> {
  try {
    const replyId = nanoid();
    const timestamp = new Date().toISOString();

    const newReply: ICommentReply = {
      id: replyId,
      commentId,
      content: reply.content,
      author: reply.author,
      timestamp: { createdAt: timestamp, updatedAt: timestamp },
    };

    const updatedReplies = [...(existingComment.replies || []), newReply];

    await updateDoc(doc(db, "comments", commentId), {
      replies: updatedReplies,
      "timestamp.updatedAt": timestamp,
    });
    return true;
  } catch (error) {
    console.error("[Firestore] addReplyToComment error:", error);
    return false;
  }
}

export async function updateCommentContent(
  commentId: string,
  content: string,
  _existingComment: IComment,
): Promise<boolean> {
  try {
    const timestamp = new Date().toISOString();
    await updateDoc(doc(db, "comments", commentId), {
      content,
      "timestamp.updatedAt": timestamp,
    });
    return true;
  } catch (error) {
    console.error("[Firestore] updateCommentContent error:", error);
    return false;
  }
}

export async function resolveComment(
  commentId: string,
  _existingComment: IComment,
): Promise<boolean> {
  try {
    const timestamp = new Date().toISOString();
    await updateDoc(doc(db, "comments", commentId), {
      resolved: true,
      "timestamp.updatedAt": timestamp,
    });
    return true;
  } catch (error) {
    console.error("[Firestore] resolveComment error:", error);
    return false;
  }
}

export async function deleteComment(commentId: string): Promise<boolean> {
  try {
    await deleteDoc(doc(db, "comments", commentId));
    return true;
  } catch (error) {
    console.error("[Firestore] deleteComment error:", error);
    return false;
  }
}

// ---------------------------------------------------------------------------
// Analysis operations
// ---------------------------------------------------------------------------

export async function createAnalysis(
  data: IAnalysisCreateInput,
  userId: string,
): Promise<string | null> {
  try {
    const id = nanoid();
    const timestamp = new Date().toISOString();

    const newAnalysis: IAnalysis = {
      id,
      documentId: data.documentId,
      userId,
      owner: userId,
      perspective: data.perspective,
      contractType: data.contractType,
      selectedText: data.selectedText,
      riskScore: data.riskScore,
      summary: data.summary,
      redFlags: data.redFlags,
      greenFlags: data.greenFlags,
      timestamp: { createdAt: timestamp },
    };

    await setDoc(userAnalysesRef(userId, id), newAnalysis);
    return id;
  } catch (error) {
    console.error("[Firestore] createAnalysis error:", error);
    return null;
  }
}

export async function deleteAnalysis(id: string): Promise<boolean> {
  try {
    const uid = await requireFirebaseUser();
    await deleteDoc(userAnalysesRef(uid, id));
    return true;
  } catch (error) {
    console.error("[Firestore] deleteAnalysis error:", error);
    return false;
  }
}
