import { useMemo } from "react";
import { useStore } from "@nanostores/react";
import { $auth } from "@/state/auth";
import { $collections } from "@/state/collections";
import type { ChatConversation } from "@/shared-types";

export function useChats() {
  const authState = useStore($auth);
  const collections = useStore($collections);

  // Filter chats by owner if user is authenticated
  const userChats = useMemo(() => {
    return authState.user && collections?.chats && Array.isArray(collections.chats)
      ? collections.chats.filter((chat) => chat.ownerId === authState.user.id)
      : [];
  }, [authState.user, collections?.chats]);

  // Deduplicate chats by ID (keep the first occurrence)
  const uniqueChats = useMemo(() => {
    const seenIds = new Set<string>();
    return userChats.filter((chat) => {
      if (seenIds.has(chat.id)) {
        return false;
      }
      seenIds.add(chat.id);
      return true;
    });
  }, [userChats]);

  return {
    chats: uniqueChats,
    isLoading: collections?.isLoading?.chats ?? true,
    error: collections?.errors?.chats,
    hasChats: uniqueChats.length > 0,
  };
}
