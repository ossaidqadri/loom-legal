import { collection, doc, orderBy, query } from "firebase/firestore";
import { db } from "./client";

export const chatDocRef = (chatId: string) => doc(db, "chats", chatId);
export const chatMessagesCollectionRef = (chatId: string) =>
  collection(db, "chats", chatId, "messages");
export const chatMessagesQuery = (chatId: string) =>
  query(chatMessagesCollectionRef(chatId), orderBy("sequence", "asc"));
