/**
 * useComments — Comment CRUD operations for a specific document
 *
 * Now uses Firestore via firestore-service.ts instead of CloudStore.
 * Real-time updates come from the global $collections.comments watcher in collections.ts.
 * This hook provides document-scoped access and CRUD operations.
 */

import { useStore } from "@nanostores/react";
import type {
  IComment,
  ICommentCreateInput,
  ICommentReplyInput,
} from "@shared-types";
import { useCallback, useMemo } from "react";
import { $collections } from "@/state/collections";
import { $auth } from "@/state/auth";
import {
  createComment,
  addReplyToComment,
  updateCommentContent,
  resolveComment,
  deleteComment,
} from "@/lib/firestore-service";

export function useComments(documentId: string) {
  const { user } = useStore($auth);
  const collections = useStore($collections);

  // All comments for this document (filtered from the global $collections watcher)
  const comments = useMemo(() => {
    if (!collections?.comments) return [];
    return (collections.comments as IComment[])
      .filter((c) => c.documentId === documentId)
      .sort(
        (a, b) =>
          new Date(b.timestamp.createdAt).getTime() -
          new Date(a.timestamp.createdAt).getTime(),
      );
  }, [collections?.comments, documentId]);

  const isLoading = collections?.isLoading?.comments ?? true;
  const error = collections?.errors?.comments ?? null;

  // Create a new comment
  const create = useCallback(
    async (input: ICommentCreateInput): Promise<string | null> => {
      if (!user) return null;
      return createComment(
        input,
        user.id,
        user.displayName || user.email || "Anonymous",
        user.email || "",
        user.photoURL,
      );
    },
    [user],
  );

  // Add reply to a comment
  const addReply = useCallback(
    async (input: ICommentReplyInput): Promise<boolean> => {
      if (!user) return false;
      const comment = comments.find((c) => c.id === input.commentId);
      if (!comment) return false;

      return addReplyToComment(
        input.commentId,
        {
          content: input.content,
          author: {
            id: user.id,
            name: user.displayName || user.email || "Anonymous",
            email: user.email,
            avatar: user.photoURL,
          },
        },
        comment,
      );
    },
    [user, comments],
  );

  // Update comment content
  const update = useCallback(
    async (commentId: string, content: string): Promise<boolean> => {
      const comment = comments.find((c) => c.id === commentId);
      if (!comment) return false;
      return updateCommentContent(commentId, content, comment);
    },
    [comments],
  );

  // Resolve a comment
  const resolve = useCallback(
    async (commentId: string): Promise<boolean> => {
      const comment = comments.find((c) => c.id === commentId);
      if (!comment) return false;
      return resolveComment(commentId, comment);
    },
    [comments],
  );

  // Delete a comment
  const remove = useCallback(async (commentId: string): Promise<boolean> => {
    return deleteComment(commentId);
  }, []);

  // Get a specific comment by ID
  const getComment = useCallback(
    (commentId: string): IComment | null => {
      return comments.find((c) => c.id === commentId) ?? null;
    },
    [comments],
  );

  return {
    comments,
    isLoading,
    error,
    createComment: create,
    addReply,
    updateComment: update,
    resolveComment: resolve,
    deleteComment: remove,
    getComment,
  };
}
