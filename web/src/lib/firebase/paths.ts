import { collection, doc, orderBy, query } from "firebase/firestore";
import { db } from "./client";

// --- Legacy flat collection paths (backward compat during migration) ---
export const chatDocRef = (chatId: string) => doc(db, "chats", chatId);
export const chatMessagesCollectionRef = (chatId: string) =>
  collection(db, "chats", chatId, "messages");
export const chatMessagesQuery = (chatId: string) =>
  query(chatMessagesCollectionRef(chatId), orderBy("sequence", "asc"));

// --- User-scoped subcollection paths (primary) ---
export const userChatsRef = (userId: string, chatId: string) =>
  doc(db, "users", userId, "chats", chatId);
export const userChatsCollectionRef = (userId: string) =>
  collection(db, "users", userId, "chats");
export const userChatsQuery = (userId: string) =>
  query(userChatsCollectionRef(userId), orderBy("updatedAt", "desc"));
export const userChatMessagesRef = (userId: string, chatId: string) =>
  collection(db, "users", userId, "chats", chatId, "messages");

export const userDocumentsRef = (userId: string, docId: string) =>
  doc(db, "users", userId, "documents", docId);
export const userDocumentsCollectionRef = (userId: string) =>
  collection(db, "users", userId, "documents");
export const userDocumentsQuery = (userId: string) =>
  query(userDocumentsCollectionRef(userId), orderBy("updatedAt", "desc"));

export const userFoldersRef = (userId: string, folderId: string) =>
  doc(db, "users", userId, "folders", folderId);
export const userFoldersCollectionRef = (userId: string) =>
  collection(db, "users", userId, "folders");
export const userFoldersQuery = (userId: string) =>
  query(userFoldersCollectionRef(userId), orderBy("timestamp.updatedAt", "desc"));

export const userAnalysesRef = (userId: string, analysisId: string) =>
  doc(db, "users", userId, "analyses", analysisId);
export const userAnalysesCollectionRef = (userId: string) =>
  collection(db, "users", userId, "analyses");
export const userAnalysesQuery = (userId: string) =>
  query(userAnalysesCollectionRef(userId), orderBy("timestamp.createdAt", "desc"));
