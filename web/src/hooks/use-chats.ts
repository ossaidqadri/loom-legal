import { useStore } from "@nanostores/react";
import { $auth } from "@/state/auth";
import { $collections } from "@/state/collections";
import type { ChatConversation } from "./use-cloudstore";

export function useChats() {
  const authState = useStore($auth);
  const collections = useStore($collections);

  // Filter chats by owner if user is authenticated
  const userChats =
    authState.user && collections?.chats && Array.isArray(collections.chats)
      ? collections.chats.filter((chat) => chat.owner === authState.user.id)
      : [];

  // Deduplicate chats by ID (keep the first occurrence)
  const seenIds = new Set<string>();
  const uniqueChats = userChats.filter((chat) => {
    if (seenIds.has(chat.id)) {
      return false;
    }
    seenIds.add(chat.id);
    return true;
  });

  return {
    chats: uniqueChats,
    isLoading: collections?.isLoading?.chats ?? true,
    error: collections?.errors?.chats,
    hasChats: uniqueChats.length > 0,
  };
}
