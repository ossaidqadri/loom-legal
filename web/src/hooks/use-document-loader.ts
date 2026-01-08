import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type { Document } from "@shared-types";
import { $collections } from "@/state/collections";

/**
 * Options for document loader
 */
interface UseDocumentLoaderOptions {
  /** Document ID to load */
  documentId: string;
  /** Current user ID for permission checks */
  currentUserId?: string;
  /** Current user email for permission checks */
  currentUserEmail?: string;
  /** Preview mode - uses initialContent instead of loading from store */
  previewMode?: boolean;
  /** Initial content for preview mode */
  initialContent?: string;
  /** Grace period in ms before showing "not found" error (default 4000) */
  gracePeriod?: number;
}

/**
 * Return type for document loader hook
 */
interface UseDocumentLoaderReturn {
  /** Loaded document data */
  document: Document | null;
  /** Loading state */
  isLoading: boolean;
  /** Error message if any */
  error: string | null;
  /** Refresh/reload the document */
  refresh: () => void;
}

/**
 * useDocumentLoader - Hook to load and manage document from CloudStore
 *
 * Handles:
 * - Loading document from collections store
 * - Permission checks (owner or shared with user)
 * - Grace period for sync delays
 * - Preview mode for templates
 * - Automatic redirects on permission denied
 *
 * @example
 * ```tsx
 * const { document, isLoading, error } = useDocumentLoader({
 *   documentId: "doc-123",
 *   currentUserId: user.id,
 *   currentUserEmail: user.email,
 * });
 * ```
 */
export function useDocumentLoader(
  options: UseDocumentLoaderOptions,
): UseDocumentLoaderReturn {
  const {
    documentId,
    currentUserId,
    currentUserEmail,
    previewMode = false,
    initialContent,
    gracePeriod = 4000,
  } = options;

  const router = useRouter();
  const [document, setDocument] = useState<Document | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const notFoundTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Refresh function to manually reload document
  const refresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  useEffect(() => {
    // In preview mode, use initialContent directly
    if (previewMode && initialContent) {
      setDocument({
        _id: documentId,
        title: "Template Preview",
        pages: [{ content: initialContent }],
        owner: currentUserId || "preview",
      } as Document);
      setIsLoading(false);
      setError(null);
      return;
    }

    // Need document ID and user to proceed
    if (!documentId || !currentUserId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    // Subscribe to collections store to get document updates
    const unsubscribe = $collections.subscribe((collections) => {
      const doc = collections?.documents?.find((d) => d._id === documentId);

      if (doc) {
        // Check access: owner OR shared with user (active status only)
        const isOwner = doc.owner === currentUserId;
        const isSharedWithUser = doc.sharing?.sharedWith?.some(
          (shared) =>
            shared.status === "active" &&
            (shared.userId === currentUserId ||
              shared.email === currentUserEmail),
        );

        // Permission check
        if (!isOwner && !isSharedWithUser) {
          setError("You do not have permission to access this document");
          setIsLoading(false);
          console.error("[useDocumentLoader] Access denied:", documentId);

          // Redirect to home after showing error
          setTimeout(() => {
            router.push("/home");
          }, 2000);
          return;
        }

        // Document found and accessible
        setDocument(doc);
        setError(null);
        setIsLoading(false);

        // Clear any pending "not found" timeout
        if (notFoundTimeoutRef.current) {
          clearTimeout(notFoundTimeoutRef.current);
          notFoundTimeoutRef.current = null;
        }
      } else {
        // Document not found yet - might be syncing
        // Wait for grace period before showing error
        if (!notFoundTimeoutRef.current) {
          console.log(
            "[useDocumentLoader] Document not in store, waiting for sync...",
          );
          notFoundTimeoutRef.current = setTimeout(() => {
            console.warn("[useDocumentLoader] Document lookup timed out");
            setError("Document not found");
            setIsLoading(false);
            notFoundTimeoutRef.current = null;
          }, gracePeriod);
        }
      }
    });

    // Cleanup
    return () => {
      unsubscribe();
      if (notFoundTimeoutRef.current) {
        clearTimeout(notFoundTimeoutRef.current);
        notFoundTimeoutRef.current = null;
      }
    };
  }, [
    documentId,
    currentUserId,
    currentUserEmail,
    previewMode,
    initialContent,
    gracePeriod,
    refreshKey,
    router,
  ]);

  return {
    document,
    isLoading,
    error,
    refresh,
  };
}
