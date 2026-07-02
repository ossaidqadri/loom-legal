import type { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import type { ChatConversation, ChatMessage } from "@/shared-types";

function serializeDate(value: unknown): string | Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === "string") return value;
  if (
    typeof value === "object" &&
    value &&
    "toDate" in value &&
    typeof (value as { toDate?: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

export function toChatConversation(
  snap: QueryDocumentSnapshot<DocumentData>,
): ChatConversation {
  const data = snap.data();

  return {
    id: snap.id,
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
    createdAt: serializeDate(data.createdAt) ?? new Date(),
    updatedAt: serializeDate(data.updatedAt) ?? new Date(),
    lastMessageAt: serializeDate(data.lastMessageAt),
    messageCount:
      typeof data.messageCount === "number" ? data.messageCount : undefined,
  };
}

export function toChatMessage(
  snap: QueryDocumentSnapshot<DocumentData>,
): ChatMessage {
  const data = snap.data();
  const content =
    typeof data.content === "string"
      ? data.content
      : typeof data.text === "string"
        ? data.text
        : "";

  return {
    id: snap.id,
    chatId: typeof data.chatId === "string" ? data.chatId : "",
    role: data.role === "assistant" ? "assistant" : "user",
    content,
    sequence: typeof data.sequence === "number" ? data.sequence : 0,
    reasoning: typeof data.reasoning === "string" ? data.reasoning : undefined,
    sources: Array.isArray(data.sources) ? data.sources : undefined,
    attachments: Array.isArray(data.attachments) ? data.attachments : undefined,
    createdAt: serializeDate(data.createdAt) ?? new Date(),
  };
}
