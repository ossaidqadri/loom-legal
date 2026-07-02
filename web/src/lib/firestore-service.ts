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

import { nanoid } from "nanoid";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  type DocumentData,
  type QuerySnapshot,
  type DocumentSnapshot,
} from "firebase/firestore";
import { db } from "./firebase";
import type {
  Document,
  IFolderItem,
  IAnalysis,
  IAnalysisCreateInput,
  IComment,
  ICommentCreateInput,
  ICommentReply,
  ICommentReplyInput,
} from "@shared-types";
import type { ChatConversation } from "@/shared-types";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Convert a Firestore doc snapshot to a typed object with the doc id as `_id`. */
function snapToDoc<T extends DocumentData>(snap: DocumentSnapshot<T>): T & { _id: string } | null {
  if (!snap.exists()) return null;
  return { _id: snap.id, ...snap.data() } as T & { _id: string };
}

/** Convert a Firestore query snapshot to a typed array with doc ids. */
function snapsToDocs<T extends DocumentData>(snaps: QuerySnapshot<T>): Array<T & { _id: string }> {
  return snaps.docs.map((d) => ({ _id: d.id, ...d.data() } as T & { _id: string }));
}

// ---------------------------------------------------------------------------
// Document operations
// ---------------------------------------------------------------------------

/**
 * Get a single document by ID.
 * Returns null if not found or on error.
 */
export async function getDocument(id: string): Promise<Document | null> {
  try {
    const snap = await getDoc(doc(db, "documents", id));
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
export async function createDocument(
  data: Omit<Document, "_id" | "createdAt" | "updatedAt" | "lastSaved">,
): Promise<string | null> {
  try {
    const id = data._id || nanoid();
    const now = new Date().toISOString();

    // Build pages array from initialContent — Firestore requires pages field
    const pageId = nanoid();
    const rawContent = data.initialContent ?? "";
    const textContent = String(rawContent).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const wordCount = textContent ? textContent.split(/\s+/).filter(Boolean).length : 0;

    const pages = [
      {
        id: pageId,
        content: rawContent || "",
        format: data.format ?? "docx",
        pageNumber: 1,
      },
    ];

    await setDoc(doc(db, "documents", id), {
      ...data,
      _id: id,
      pages,
      currentPage: 1,
      wordCount,
      sharing: data.sharing ?? {
        isShared: false,
        sharedWith: [],
        settings: {
          allowEditorsShare: false,
          editorsCanDownload: false,
          viewersCanDownload: false,
        },
      },
      permissions: data.permissions ?? {
        canRead: true,
        canWrite: true,
        canDelete: true,
        canShare: true,
      },
      location: data.location ?? "",
      parents: data.parents ?? [],
      tags: data.tags ?? [],
      meta: data.meta ?? {
        type: { mime: "application/octet-stream", extension: "docx" },
        size: 0,
      },
      createdAt: now,
      updatedAt: now,
      lastSaved: now,
    });
    return id;
  } catch (error) {
    console.error("[Firestore] createDocument error:", error);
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
    await updateDoc(doc(db, "documents", id), {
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
  try {
    await deleteDoc(doc(db, "documents", id));
    return true;
  } catch (error) {
    console.error("[Firestore] deleteDocument error:", error);
    return false;
  }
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
    const original = await getDocument(originalId);
    if (!original) return null;

    const newId = nanoid();
    const now = new Date().toISOString();
    await setDoc(doc(db, "documents", newId), {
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
    const snap = await getDoc(doc(db, "folders", id));
    return snapToDoc<IFolderItem>(snap);
  } catch (error) {
    console.error("[Firestore] getFolder error:", error);
    return null;
  }
}

export async function createFolder(
  data: Omit<IFolderItem, "id">,
): Promise<string | null> {
  try {
    const id = data.id || nanoid();
    const now = new Date().toISOString();
    await setDoc(doc(db, "folders", id), {
      ...data,
      id,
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
    await updateDoc(doc(db, "folders", id), {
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
  try {
    await deleteDoc(doc(db, "folders", id));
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
    const original = await getFolder(originalId);
    if (!original) return null;

    const newId = nanoid();
    const now = new Date().toISOString();
    await setDoc(doc(db, "folders", newId), {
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
    const snap = await getDoc(doc(db, "chats", id));
    return snapToDoc<ChatConversation>(snap);
  } catch (error) {
    console.error("[Firestore] getChat error:", error);
    return null;
  }
}

export async function createChat(
  data: Omit<ChatConversation, "id">,
): Promise<string | null> {
  try {
    const id = data.id || nanoid();
    await setDoc(doc(db, "chats", id), {
      ...data,
      id,
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: data.updatedAt || new Date().toISOString(),
    });
    return id;
  } catch (error) {
    console.error("[Firestore] createChat error:", error);
    return null;
  }
}

export async function updateChat(
  id: string,
  updates: Partial<ChatConversation>,
): Promise<boolean> {
  try {
    await updateDoc(doc(db, "chats", id), {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
    return true;
  } catch (error) {
    console.error("[Firestore] updateChat error:", error);
    return false;
  }
}

export async function deleteChat(id: string): Promise<boolean> {
  try {
    await deleteDoc(doc(db, "chats", id));
    return true;
  } catch (error) {
    console.error("[Firestore] deleteChat error:", error);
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
  existingComment: IComment,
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
  existingComment: IComment,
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
      perspective: data.perspective,
      contractType: data.contractType,
      selectedText: data.selectedText,
      riskScore: data.riskScore,
      summary: data.summary,
      redFlags: data.redFlags,
      greenFlags: data.greenFlags,
      timestamp: { createdAt: timestamp },
    };

    await setDoc(doc(db, "analyses", id), newAnalysis);
    return id;
  } catch (error) {
    console.error("[Firestore] createAnalysis error:", error);
    return null;
  }
}

export async function deleteAnalysis(id: string): Promise<boolean> {
  try {
    await deleteDoc(doc(db, "analyses", id));
    return true;
  } catch (error) {
    console.error("[Firestore] deleteAnalysis error:", error);
    return false;
  }
}
