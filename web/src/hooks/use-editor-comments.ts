import { useMemo, useCallback } from "react";
import type { Editor } from "@tiptap/react";

/**
 * Custom hook to manage editor comments efficiently
 */
export function useEditorComments(comments: any[] = [], updateComment: (id: string, content: string) => Promise<any>, cloudStore: any) {
  // Debounced function to update comment ranges efficiently
  const debouncedUpdateCommentRanges = useMemo(() => {
    let timeoutId: NodeJS.Timeout | null = null;
    let pendingUpdates: Array<{ id: string; content: string; range: { from: number; to: number } }> = [];

    return {
      update: (id: string, content: string, newFrom: number, newTo: number) => {
        // Clear existing timeout
        if (timeoutId) {
          clearTimeout(timeoutId);
        }

        // Add to pending updates
        const existingIndex = pendingUpdates.findIndex(update => update.id === id);
        if (existingIndex >= 0) {
          pendingUpdates[existingIndex] = { id, content, range: { from: newFrom, to: newTo } };
        } else {
          pendingUpdates.push({ id, content, range: { from: newFrom, to: newTo } });
        }

        // Set new timeout to batch updates
        timeoutId = setTimeout(async () => {
          try {
            // Process all pending updates in a single batch
            const updatePromises = pendingUpdates.map(async (update) => {
              await updateComment(update.id, update.content);

              // Update range in CloudStore
              const commentsCollection = cloudStore?.collection("comments");
              const query = cloudStore?.query.where("id", "EQUAL", update.id);
              if (commentsCollection && query) {
                commentsCollection.update(query, {
                  range: update.range,
                });
              }
            });

            await Promise.all(updatePromises);
          } catch (error) {
            console.error('Error updating comment ranges:', error);
          } finally {
            pendingUpdates = []; // Clear pending updates after processing
          }
        }, 250); // 250ms debounce
      },
      flush: () => {
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
      }
    };
  }, [updateComment, cloudStore]);

  // Function to handle comment range updates efficiently
  const handleCommentRangeUpdates = useCallback((editor: Editor, transaction: any) => {
    if (!transaction.docChanged || !comments) return;

    // NEW: Mark as having unsaved changes
    // Note: This would need to be passed from parent component
    // editorActions.markAsChanged();

    const mapping = transaction.mapping;

    // Find comments that are actually affected by this transaction
    const affectedComments = comments.filter(comment => {
      const newFrom = mapping.map(comment.range.from);
      const newTo = mapping.map(comment.range.to);
      return newFrom !== comment.range.from || newTo !== comment.range.to;
    });

    // Only update affected comments using debounced updates
    affectedComments.forEach(comment => {
      const newFrom = mapping.map(comment.range.from);
      const newTo = mapping.map(comment.range.to);
      debouncedUpdateCommentRanges.update(comment.id, comment.content, newFrom, newTo);
    });
  }, [comments, debouncedUpdateCommentRanges]);

  return {
    handleCommentRangeUpdates,
    debouncedUpdateCommentRanges,
  };
}