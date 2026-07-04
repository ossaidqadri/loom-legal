"use client";

import { useStore } from "@nanostores/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { $auth } from "@/state/auth";
import { $collections } from "@/state/collections";
import { searchActions } from "@/state/search";
import { getDocuments } from "@/lib/firestore-service";
import type { Document } from "@shared-types";

// Lazy load heavy components
const ReactHome = dynamic(() => import("@/components/home"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
    </div>
  ),
});

const ListView = dynamic(
  () => import("@/components/shared/ui/list-view").then((m) => ({ default: m.ListView })),
  { ssr: false },
);

export default function VaultPage() {
  const authState = useStore($auth);
  const collections = useStore($collections);

  const [allDocuments, setAllDocuments] = useState<Document[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Seed from the real-time watcher store
  useEffect(() => {
    if (collections.documents.length > 0) {
      setAllDocuments(collections.documents);
      setHasMore(collections.pagination.documents.hasMore);
    }
  }, [collections.documents, collections.pagination.documents.hasMore]);

  useEffect(() => {
    if (authState.isInitialized && authState.user) {
      searchActions.setCurrentPage("vault");
    }
  }, [authState.isInitialized, authState.user]);

  const handleLoadMore = useCallback(async () => {
    if (!authState.user || isLoadingMore || !hasMore) return;

    setIsLoadingMore(true);
    try {
      const lastDoc = collections.pagination.documents.lastDoc;
      const result = await getDocuments({
        parentId: authState.user.id,
        orderBy: "updatedAt",
        orderDirection: "desc",
        limit: 20,
        cursor: lastDoc ?? undefined,
      });

      setAllDocuments((prev) => {
        const existingIds = new Set(prev.map((d) => d._id));
        const newDocs = result.documents.filter((d) => !existingIds.has(d._id));
        return [...prev, ...newDocs];
      });
      setHasMore(result.hasMore);
    } catch (err) {
      console.error("[Vault] load more error:", err);
    } finally {
      setIsLoadingMore(false);
    }
  }, [authState.user, isLoadingMore, hasMore, collections.pagination.documents.lastDoc]);

  // Show loading while auth is initializing
  if (!authState.isInitialized || !authState.user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  // Client-side filter: only root-level documents (location === user.id)
  const vaultDocuments = allDocuments.filter(
    (doc) => (doc.parents?.at(-1) || doc.location) === authState.user?.id,
  );

  return (
    <ReactHome pathname="/vault">
      <div className="px-2 py-2 md:px-4 relative">
        <div className="max-w-7xl mx-auto flex flex-col gap-y-4">
          <div>
            <ListView
              headlineText="Vault"
              items={vaultDocuments}
              showHeadline={true}
              defaultSortField="modified"
              defaultSortDirection="desc"
              collapsible={true}
              isLoading={collections.isLoading.documents}
              hasMore={hasMore}
              isLoadingMore={isLoadingMore}
              onLoadMore={handleLoadMore}
              enableContextMenu={true}
              enableDropdownMenu={true}
              enableOpen={true}
              enableOpenNewTab={true}
              enableDetails={true}
              enableRename={true}
              enableShare={true}
              enableCopy={false}
              enableDownload={true}
              enableDelete={true}
              enableSorting={true}
              enableBulkSelection={true}
            />
          </div>
        </div>
      </div>
    </ReactHome>
  );
}
