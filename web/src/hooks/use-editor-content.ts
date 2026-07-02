import { useState, useEffect, useCallback, useMemo } from "react";
import type { Editor } from "@tiptap/react";
import { useStore } from "@nanostores/react";
import { editorInstance } from "@/state/editor";

/**
 * Custom hook to manage editor content and related operations
 */
export function useEditorContent() {
  const editor = useStore(editorInstance);
  const [signatureMarks, setSignatureMarks] = useState<any[]>([]);

  // Helper function to extract signature marks from editor content
  const extractSignatureMarksFromEditor = useCallback((editor: any) => {
    if (!editor || editor.isDestroyed) return [];

    const marks: any[] = [];
    const { doc } = editor.state;

    doc.nodesBetween(0, doc.content.size, (node: any) => {
      if (node.type.name === "signatureMark") {
        marks.push(node.attrs);
      }
    });

    return marks;
  }, []);

  // Debounced function to update signature marks
  const updateSignatureMarks = useCallback(() => {
    if (!editor || editor.isDestroyed) return;

    let updateTimeout: NodeJS.Timeout | null = null;

    const debouncedUpdate = () => {
      // Clear previous timeout to debounce updates
      if (updateTimeout) {
        clearTimeout(updateTimeout);
      }

      // Set new timeout to batch updates
      updateTimeout = setTimeout(() => {
        const marks = extractSignatureMarksFromEditor(editor);
        setSignatureMarks(marks);
      }, 100); // 100ms debounce for signature marks
    };

    return {
      update: debouncedUpdate,
      cleanup: () => {
        if (updateTimeout) {
          clearTimeout(updateTimeout);
        }
      }
    };
  }, [editor, extractSignatureMarksFromEditor]);

  // Effect to listen to editor updates for signature marks
  useEffect(() => {
    if (!editor) return;

    const { update, cleanup } = updateSignatureMarks();

    editor.on("update", update);
    update(); // Initial update

    return () => {
      cleanup();
      editor.off("update", update);
    };
  }, [editor, updateSignatureMarks]);

  return {
    signatureMarks,
    setSignatureMarks,
  };
}