import { useMemo, useCallback } from "react";
import type { Editor } from "@tiptap/react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

/**
 * Custom hook to manage editor comment range updates efficiently.
 * When the editor content changes (e.g., user types), comment ranges need
 * to be remapped to track the new positions. This hook batches those updates.
 *
 * @param comments           - The current comments array (from useComments)
 * @param updateCommentFn   - Firestore updateComment function (from firestore-service)
 */
export function useEditorComments(
  comments: any[] = [],
  updateCommentFn?: (id: string, content: string) => Promise<boolean>,
) {
  // Debounced function to update comment ranges efficiently
  const debouncedUpdateCommentRanges = useMemo(() => {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let pendingUpdates: Array<{
      id: string;
      content: string;
      range: { from: number; to: number };
    }> = [];

    return {
      update: (id: string, content: string, newFrom: number, newTo: number) => {
        if (timeoutId) clearTimeout(timeoutId);

        const existingIndex = pendingUpdates.findIndex((u) => u.id === id);
        if (existingIndex >= 0) {
          pendingUpdates[existingIndex] = { id, content, range: { from: newFrom, to: newTo } };
        } else {
          pendingUpdates.push({ id, content, range: { from: newFrom, to: newTo } });
        }

        timeoutId = setTimeout(async () => {
          try {
            const updatePromises = pendingUpdates.map(async (update) => {
              // Update the comment content if changed
              if (updateCommentFn) {
                await updateCommentFn(update.id, update.content);
              }
              // Update the comment range in Firestore
              await updateDoc(doc(db, "comments", update.id), {
                range: update.range,
              });
            });

            await Promise.all(updatePromises);
          } catch (error) {
            console.error("Error updating comment ranges:", error);
          } finally {
            pendingUpdates = [];
          }
        }, 250);
      },

      flush: () => {
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
      },
    };
  }, [updateCommentFn]);

  const handleCommentRangeUpdates = useCallback(
    (editor: Editor, transaction: any) => {
      if (!transaction.docChanged || !comments) return;

      const mapping = transaction.mapping;

      const affectedComments = comments.filter((comment) => {
        const newFrom = mapping.map(comment.range.from);
        const newTo = mapping.map(comment.range.to);
        return newFrom !== comment.range.from || newTo !== comment.range.to;
      });

      affectedComments.forEach((comment) => {
        const newFrom = mapping.map(comment.range.from);
        const newTo = mapping.map(comment.range.to);
        debouncedUpdateCommentRanges.update(comment.id, comment.content, newFrom, newTo);
      });
    },
    [comments, debouncedUpdateCommentRanges],
  );

  return {
    handleCommentRangeUpdates,
    debouncedUpdateCommentRanges,
  };
}
