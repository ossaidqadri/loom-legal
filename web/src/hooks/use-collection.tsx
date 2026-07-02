import { useStore } from "@nanostores/react";
import { useEffect, useState } from "react";
import { $collections } from "@/state/collections";

interface CollectionState<T = any> {
  collection: T[];
  isLoading: boolean;
  error?: string;
}

// Determine if this collection type is handled by unified stores
const isHandledByUnifiedStore = (collectionName: string): boolean => {
  return ["documents", "folders", "chats", "comments", "analyses"].includes(
    collectionName,
  );
};

export const useCollection = <T = any>(
  collection: any,
  query: any,
  collectionName?: string,
): CollectionState<T> | undefined => {
  // If this is a handled collection, use the unified store
  if (collectionName && isHandledByUnifiedStore(collectionName)) {
    const collections = useStore($collections);

    switch (collectionName) {
      case "documents":
        return {
          collection: collections.documents as T[],
          isLoading: collections.isLoading.documents,
          error: collections.errors.documents || undefined,
        };
      case "folders":
        return {
          collection: collections.folders as T[],
          isLoading: collections.isLoading.folders,
          error: collections.errors.folders || undefined,
        };
      case "chats":
        return {
          collection: collections.chats as T[],
          isLoading: collections.isLoading.chats,
          error: collections.errors.chats || undefined,
        };
      case "comments":
        return {
          collection: collections.comments as T[],
          isLoading: collections.isLoading.comments,
          error: collections.errors.comments || undefined,
        };
      case "analyses":
        return {
          collection: collections.analyses as T[],
          isLoading: collections.isLoading.analyses,
          error: collections.errors.analyses || undefined,
        };
      default:
        break;
    }
  }

  // For unhandled collections or when no collectionName is provided, maintain the original useEffect implementation
  const [state, setState] = useState<CollectionState<T> | undefined>(undefined);

  useEffect(() => {
    if (collection && query) {
      collection.watch(query, setState);
    }
  }, [collection, query]);

  // Remove the console log
  // useEffect(() => {
  //   console.log("collection changed", state);
  // }, [state]);

  return state;
};
