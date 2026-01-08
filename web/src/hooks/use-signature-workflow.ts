import { useState, useCallback, useEffect } from "react";
import type { Editor } from "@tiptap/react";
import { nanoid } from "nanoid";
import type { Document } from "@shared-types";
import { editorActions } from "@/state/editor";

/**
 * Signature mark type
 */
interface SignatureMark {
  id: string;
  type: "signature" | "initial";
  label?: string;
  assignedTo: { email: string; name?: string };
  status: "pending" | "signed";
  signature?: {
    id: string;
    dataUrl: string;
    signedBy: { userId: string; email: string; name: string };
    signedAt: string;
  };
}

/**
 * Signature context for panel
 */
interface SignatureContext {
  type: "signature" | "initial";
  email: string;
  markId?: string;
  bulkSign?: boolean;
  pendingMarkIds?: string[];
}

/**
 * Current user type
 */
interface CurrentUser {
  id: string;
  email: string;
  displayName?: string;
}

/**
 * Options for signature workflow hook
 */
interface UseSignatureWorkflowOptions {
  /** TipTap editor instance */
  editor: Editor | null;
  /** Current document data */
  document: Document | null;
  /** Current user */
  currentUser: CurrentUser | null;
  /** Function to update document in database */
  updateDocument: (id: string, updates: Partial<Document>) => Promise<boolean>;
  /** Whether user can unlock document */
  canUnlockDocument?: boolean;
}

/**
 * Return type for signature workflow hook
 */
interface UseSignatureWorkflowReturn {
  /** All signature marks extracted from editor */
  signatureMarks: SignatureMark[];
  /** Signature panel open state */
  isSignaturePanelOpen: boolean;
  /** Signature context (which mark is being signed) */
  signatureContext: SignatureContext | null;
  /** Open signature panel for a mark */
  handleMarkClick: (markId: string) => void;
  /** Handle signature completion */
  handleSignatureComplete: (
    dataUrl: string,
    signatureType: "signature" | "initial",
  ) => Promise<void>;
  /** Handle document unlock */
  handleUnlockDocument: () => Promise<void>;
  /** Close signature panel */
  closeSignaturePanel: () => void;
  /** Extract signature marks from editor (utility) */
  extractSignatureMarks: () => SignatureMark[];
}

/**
 * Extract signature marks from TipTap editor content
 * This is the single source of truth for signature mark extraction
 */
function extractSignatureMarksFromEditor(editor: Editor | null): SignatureMark[] {
  if (!editor || editor.isDestroyed) return [];

  const marks: SignatureMark[] = [];
  const { doc } = editor.state;

  doc.nodesBetween(0, doc.content.size, (node: any) => {
    if (node.type.name === "signatureMark") {
      marks.push(node.attrs as SignatureMark);
    }
  });

  return marks;
}

/**
 * useSignatureWorkflow - Hook to manage signature marks and signing workflow
 *
 * Handles:
 * - Extracting signature marks from editor
 * - Managing signature panel state
 * - Mark click handling and permission checks
 * - Signature completion and database updates
 * - Document unlock (reset all signatures)
 * - Bulk signing support
 *
 * This hook deduplicates signature extraction logic that was previously
 * scattered across multiple places in the editor component.
 *
 * @example
 * ```tsx
 * const {
 *   signatureMarks,
 *   isSignaturePanelOpen,
 *   handleMarkClick,
 *   handleSignatureComplete
 * } = useSignatureWorkflow({
 *   editor,
 *   document,
 *   currentUser,
 *   updateDocument,
 * });
 * ```
 */
export function useSignatureWorkflow(
  options: UseSignatureWorkflowOptions,
): UseSignatureWorkflowReturn {
  const {
    editor,
    document,
    currentUser,
    updateDocument,
    canUnlockDocument = false,
  } = options;

  const [signatureMarks, setSignatureMarks] = useState<SignatureMark[]>([]);
  const [isSignaturePanelOpen, setIsSignaturePanelOpen] = useState(false);
  const [signatureContext, setSignatureContext] =
    useState<SignatureContext | null>(null);

  // Extract signature marks utility
  const extractSignatureMarks = useCallback(() => {
    return extractSignatureMarksFromEditor(editor);
  }, [editor]);

  // Update signature marks when editor content changes
  useEffect(() => {
    if (!editor || editor.isDestroyed) return;

    const updateMarks = () => {
      const marks = extractSignatureMarksFromEditor(editor);
      setSignatureMarks(marks);
    };

    // Initial extraction
    updateMarks();

    // Listen to editor updates
    editor.on("update", updateMarks);

    return () => {
      editor.off("update", updateMarks);
    };
  }, [editor]);

  // Handle mark click
  const handleMarkClick = useCallback(
    (markId: string) => {
      if (!currentUser) return;

      // Find mark from current state
      let mark = signatureMarks.find((m) => m.id === markId);

      // Fallback: extract from editor if not in state
      if (!mark && editor && !editor.isDestroyed) {
        const editorMarks = extractSignatureMarksFromEditor(editor);
        mark = editorMarks.find((m) => m.id === markId);
      }

      if (!mark) {
        console.warn("[SignatureWorkflow] Mark not found:", markId);
        return;
      }

      // Check if mark is assigned to current user
      const isAssigned =
        mark.assignedTo?.email === currentUser.email ||
        mark.assignedTo?.email === "unassigned";

      if (!isAssigned) {
        console.warn(
          "[SignatureWorkflow] Mark not assigned to user:",
          mark.assignedTo?.email,
          "vs",
          currentUser.email,
        );
        return;
      }

      // Check if already signed
      if (mark.status === "signed") {
        console.warn("[SignatureWorkflow] Mark already signed");
        return;
      }

      // Open signature panel
      setSignatureContext({
        type: mark.type,
        email: currentUser.email,
        markId,
      });
      setIsSignaturePanelOpen(true);
    },
    [signatureMarks, currentUser, editor],
  );

  // Setup event listener for signature mark clicks (from extension)
  useEffect(() => {
    const handleSignatureMarkClick = (event: any) => {
      const { markId } = event.detail;
      handleMarkClick(markId);
    };

    window.addEventListener("signature-mark-click", handleSignatureMarkClick);

    return () => {
      window.removeEventListener(
        "signature-mark-click",
        handleSignatureMarkClick,
      );
    };
  }, [handleMarkClick]);

  // Handle signature completion
  const handleSignatureComplete = useCallback(
    async (dataUrl: string, signatureType: "signature" | "initial") => {
      if (!document || !currentUser || !editor) return;

      const markId = signatureContext?.markId;
      const pendingMarkIds = signatureContext?.pendingMarkIds;
      const bulkSign = signatureContext?.bulkSign;

      if (!markId) return;

      // Create signature data
      const newSignature = {
        id: nanoid(),
        dataUrl,
        signedBy: {
          userId: currentUser.id,
          email: currentUser.email,
          name: currentUser.displayName || currentUser.email || "Anonymous",
        },
        signedAt: new Date().toISOString(),
      };

      // Determine which marks to sign (bulk or single)
      const marksToSign =
        bulkSign && pendingMarkIds ? pendingMarkIds : [markId];

      // Update all applicable marks in editor
      console.log("[SignatureWorkflow] Updating marks:", marksToSign);
      let updateCount = 0;
      for (const mId of marksToSign) {
        const updateSuccess = editor.commands.updateSignatureMark(mId, {
          status: "signed",
          signature: newSignature,
        });
        if (updateSuccess) {
          updateCount++;
        }
      }

      if (updateCount === 0) {
        console.error("[SignatureWorkflow] Failed to update any marks");
        setSignatureContext(null);
        setIsSignaturePanelOpen(false);
        return;
      }

      console.log(
        `[SignatureWorkflow] ${updateCount} mark(s) updated successfully`,
      );

      // Add signature to document signatures array
      const updatedSignatures = [
        ...(document.signatures || []),
        newSignature,
      ];

      // Update signature request status if applicable
      const updatedSignatureRequests = document.signatureRequests?.map((req) =>
        (req.userId === currentUser.id || req.email === currentUser.email) &&
        req.status === "pending"
          ? { ...req, status: "signed" as const }
          : req,
      );

      // Extract all current marks from editor (after update)
      setTimeout(() => {
        const currentMarks = extractSignatureMarksFromEditor(editor);

        // Save to database
        updateDocument(document._id, {
          signatures: updatedSignatures,
          signatureMarks: currentMarks,
          signatureRequests: updatedSignatureRequests,
        } as any).then((success) => {
          if (success) {
            editorActions.markAsSaved();
          }
        });
      }, 0);

      // Close panel
      setSignatureContext(null);
      setIsSignaturePanelOpen(false);
    },
    [document, currentUser, editor, updateDocument, signatureContext],
  );

  // Handle document unlock (reset all signatures)
  const handleUnlockDocument = useCallback(async () => {
    if (!document || !canUnlockDocument || !editor) return;

    // Reset signature marks to pending status
    const currentMarks = extractSignatureMarksFromEditor(editor);
    const resetMarks = currentMarks.map((mark) => ({
      ...mark,
      status: "pending" as const,
      signature: undefined,
    }));

    // Reset signature requests to 'pending' status
    const resetRequests =
      document.signatureRequests?.map((request) => ({
        ...request,
        status: "pending" as const,
      })) || [];

    // Update marks in editor
    currentMarks.forEach((mark) => {
      editor.commands.updateSignatureMark(mark.id, {
        status: "pending",
        signature: undefined,
      });
    });

    // Update database
    const success = await updateDocument(document._id, {
      signatures: [],
      signatureMarks: resetMarks,
      signatureRequests: resetRequests,
    } as any);

    if (success) {
      console.log("[SignatureWorkflow] Document unlocked successfully");
      editorActions.markAsSaved();
    }
  }, [document, canUnlockDocument, editor, updateDocument]);

  // Close signature panel
  const closeSignaturePanel = useCallback(() => {
    setIsSignaturePanelOpen(false);
    setSignatureContext(null);
  }, []);

  return {
    signatureMarks,
    isSignaturePanelOpen,
    signatureContext,
    handleMarkClick,
    handleSignatureComplete,
    handleUnlockDocument,
    closeSignaturePanel,
    extractSignatureMarks,
  };
}
