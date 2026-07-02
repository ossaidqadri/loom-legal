import { useStore } from "@nanostores/react";
import type { Document } from "@shared-types";
import { useMemo } from "react";
import { $auth } from "../state/auth";
import { $collections } from "../state/collections";

export function useSharedDocuments() {
  const authState = useStore($auth);
  const collections = useStore($collections);

  // Filter shared documents for current user
  const { sharedDocuments, isLoading } = useMemo(() => {
    const docs =
      collections?.sharedWithMe && Array.isArray(collections.sharedWithMe)
        ? collections.sharedWithMe.filter((doc: any) => {
            // Filter based on current user being in sharedWith list and not being owner
            if (!authState.user?.email) return false;

            const isSharedWithUser = doc.sharing?.sharedWith?.some(
              (shared: any) =>
                shared.status === "active" &&
                ((shared.userId && shared.userId === authState.user.id) ||
                  (shared.email && shared.email === authState.user.email)),
            );

            return isSharedWithUser && doc.owner !== authState.user.id;
          })
        : [];

    return {
      sharedDocuments: docs,
      isLoading: collections?.isLoading?.sharedWithMe ?? true,
    };
  }, [collections, authState.user?.id, authState.user?.email]);

  return {
    documents: sharedDocuments,
    isLoading,
  };
}
