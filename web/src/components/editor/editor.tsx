import { useStore } from "@nanostores/react";
import { debounce } from "@repo/shadcn-ui/lib/utils";
import type { Document } from "@shared-types";
import { Collaboration } from "@tiptap/extension-collaboration";
import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";
import { Link } from "@tiptap/extension-link";
import ListItem from "@tiptap/extension-list-item";
import { TableOfContents } from "@tiptap/extension-table-of-contents";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Underline } from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Lock, PenTool, X as XIcon } from "lucide-react";
import { nanoid } from "nanoid";
import { computed } from "nanostores";
import { useRouter } from "next/navigation";
import {
  Fragment,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CollaborationCaret } from "tiptap-collaboration-caret-plus";
import type { WebsocketProvider } from "y-websocket";
import * as Y from "yjs";
import { Image } from "@/components/tiptap-node/image-node/image-node-extension";
import { TableKit } from "@/components/tiptap-node/table-node/extensions/table-node-extension";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useComments } from "@/hooks/use-comments";
import { useDocumentPermissions } from "@/hooks/use-document-permissions";
import { useEditorComments } from "@/hooks/use-editor-comments";
import { useEditorContent } from "@/hooks/use-editor-content";
import { useEditorState } from "@/hooks/use-editor-state";
import { getDocument, updateDocument } from "@/lib/firestore-service";
import { validateTipTapDocument } from "@/lib/tiptap-validation";
import { showToast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import {
  destroyYjsDoc,
  getOrCreateYjsDoc,
  isConnected,
  YjsDocHandle,
} from "@/lib/yjs-doc";
import { aiChatActions } from "@/state/ai-chat";
import { $auth } from "@/state/auth";
import { $collections } from "@/state/collections";
import { editorActions, editorUIState } from "@/state/editor";
import { AnalysisDialog } from "./analysis-dialog";
import { CollaborationAvatars } from "./collaboration-avatars";
import { CommentDialog } from "./comment-dialog";
import { CommentsSidebar } from "./comments/comments-sidebar";
import { EditorControls } from "./editor-controls";
import { EditorPageContainer } from "./editor-page-container";
import { CommentExtension } from "./extensions/comment-extension";
import { CustomHeading } from "./extensions/custom-heading";
import { GreenFlag, RedFlag } from "./extensions/flag-mark";
import { FontFamily } from "./extensions/font-family";
import { FontSize } from "./extensions/font-size";
import { LineHeight } from "./extensions/line-height";
import { PageBreak } from "./extensions/page-break";
import { SignatureMark } from "./extensions/signature-mark";
import { SignatureNode } from "./extensions/signature-node";
import { PageSettingsDialog } from "./page-settings-dialog";
import { SelectionMenu } from "./selection-menu";
import { SignaturePanel } from "./signature-panel";
import { SignatureSidebar } from "./signature-sidebar";

const EditorAIChatPanel = lazy(() =>
  import("./editor-ai-chat-panel").then((m) => ({
    default: m.EditorAIChatPanel,
  })),
);
const AIFab = lazy(() =>
  import("./ai-fab").then((m) => ({ default: m.AIFab })),
);
const EditorStatusBar = lazy(() =>
  import("./editor-controls").then((m) => ({ default: m.EditorStatusBar })),
);

// Note: PAGINATION_CONFIG is now computed dynamically from page settings
// See paginationConfig atom in state/editor.ts

// Debug flag - set to true for development debugging
const DEBUG = false;
const debug = (...args: any[]) => DEBUG && console.log("[Editor]", ...args);
const debugError = (...args: any[]) =>
  DEBUG && console.error("[Editor]", ...args);

// Deterministic color generation from userId for stable cursor colors
function stringToColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return `hsl(${Math.abs(hash) % 360}, 70%, 50%)`;
}

// Helper function to extract signature marks from editor content
const extractSignatureMarksFromEditor = (editor: any) => {
  if (!editor || editor.isDestroyed) return [];

  const marks: any[] = [];
  const { doc } = editor.state;

  doc.nodesBetween(0, doc.content.size, (node: any) => {
    if (node.type.name === "signatureMark") {
      marks.push(node.attrs);
    }
  });

  return marks;
};

const DocumentEditor = ({
  documentId,
  hideHeaderRow = false,
  previewMode = false,
  initialContent,
}: {
  documentId: string;
  hideHeaderRow?: boolean;
  previewMode?: boolean;
  initialContent?: string;
}) => {
  // Yjs document ref - will be set via getOrCreateYjsDoc
  const yDocRef = useRef<Y.Doc | null>(null);
  const [provider, setProvider] = useState<WebsocketProvider | null>(null);
  const [collaborationDoc, setCollaborationDoc] = useState<Y.Doc | null>(null);
  const [documentData, setDocumentData] = useState<Document | null>(null);
  const [isLoadingDocument, setIsLoadingDocument] = useState(true);
  const [documentError, setDocumentError] = useState<string | null>(null);
  const router = useRouter();

  // Comments state
  const isCommentsSidebarOpen = useStore(
    computed(editorUIState, (state) => state.isCommentsSidebarOpen),
  );
  // Signature sidebar state
  const isSignatureSidebarOpen = useStore(
    computed(editorUIState, (state) => state.isSignatureSidebarOpen),
  );
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
  const [showCommentDialog, setShowCommentDialog] = useState(false);
  const [isCreatingComment, setIsCreatingComment] = useState(false);
  const [showAnalysisDialog, setShowAnalysisDialog] = useState(false);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [flagTooltip, setFlagTooltip] = useState<{
    isOpen: boolean;
    type: "red" | "green";
    reason: string;
    severity: string;
    recommendation?: string;
    position: { x: number; y: number };
  } | null>(null);
  const selectionTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const notFoundTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const editorContainerRef = useRef<HTMLDivElement | null>(null);

  // Use the new editor state hook
  const { state: editorState, actions: editorActionsState } = useEditorState();
  const { signatureMarks, setSignatureMarks } = useEditorContent();

  // Destructure values from the hooks
  const { isAIPanelOpen } = editorState;
  const { setSelectionRange, setSelectionMenuPosition, setShowSelectionMenu } =
    editorActionsState;

  // Signature mark state
  const [isSignaturePanelOpen, setIsSignaturePanelOpen] = useState(false);
  const [signatureContext, setSignatureContext] = useState<{
    type: "signature" | "initial";
    email: string;
    markId?: string;
    bulkSign?: boolean;
    pendingMarkIds?: string[];
  } | null>(null);

  const { user: currentUser } = useStore($auth);
  // Comments hook
  const {
    comments,
    isLoading: isLoadingComments,
    createComment,
    addReply,
    updateComment,
    resolveComment,
    deleteComment,
    getComment,
  } = useComments(documentId);

  // Use the new comment management hook (after comments and updateComment are defined)
  const { handleCommentRangeUpdates } = useEditorComments(
    comments,
    updateComment,
  );

  // Initialize Yjs document and provider
  useEffect(() => {
    if (previewMode) {
      return;
    }

    if (!yDocRef.current) {
      yDocRef.current = new Y.Doc();
    }

    const userId = currentUser?.id || "anonymous";
    const { yDoc, provider: wsProvider } = getOrCreateYjsDoc(
      documentId,
      userId,
    );

    yDocRef.current = yDoc;
    setCollaborationDoc(yDoc);
    setProvider(wsProvider);

    if (wsProvider) {
      // Set awareness user info
      const userName =
        currentUser?.displayName || currentUser?.email || "Anonymous User";
      const userColor = stringToColor(userId);
      wsProvider.awareness.setLocalStateField("user", {
        id: userId,
        name: userName,
        color: userColor,
      });

      // Track connection status
      const handleStatus = ({ status }: { status: string }) => {
        editorUIState.set({
          ...editorUIState.get(),
          isConnected: status === "connected",
        });
      };
      wsProvider.on("status", handleStatus);

      return () => {
        wsProvider.off("status", handleStatus);
        destroyYjsDoc(documentId);
        setCollaborationDoc(null);
        setProvider(null);
      };
    }

    return () => {
      destroyYjsDoc(documentId);
      setCollaborationDoc(null);
      setProvider(null);
    };
  }, [documentId, previewMode, currentUser]);

  // Load document from unified collections store
  useEffect(() => {
    console.log(currentUser);

    // In preview mode, use initialContent directly
    if (previewMode && initialContent) {
      setDocumentData({
        _id: documentId,
        title: "Template Preview",
        pages: [{ content: initialContent }],
        owner: currentUser?.id || "preview",
      } as Document);
      setIsLoadingDocument(false);
      return;
    }

    if (!documentId || !currentUser) {
      setIsLoadingDocument(false);
      return;
    }

    setIsLoadingDocument(true);

    let cancelled = false;

    const applyDocument = (doc: Document) => {
      if (doc) {
        // Check access: owner OR shared with user (active status only)
        const isOwner = doc.owner === currentUser.id;
        const isSharedWithUser = doc.sharing?.sharedWith?.some(
          (shared) =>
            shared.status === "active" &&
            (shared.userId === currentUser.id ||
              shared.email === currentUser.email),
        );

        if (!isOwner && !isSharedWithUser) {
          setDocumentError(
            "You do not have permission to access this document",
          );
          console.error("[Editor] Access denied for document:", documentId);
          setTimeout(() => {
            router.push("/home");
          }, 2000);
          return;
        }

        console.log("[Editor] CloudStore document loaded:", {
          title: doc.title,
          hasContent: !!doc.pages?.[0]?.content,
          contentType: typeof doc.pages?.[0]?.content,
          contentPreview:
            typeof doc.pages?.[0]?.content === "string"
              ? doc.pages[0].content.substring(0, 100)
              : JSON.stringify(doc.pages?.[0]?.content).substring(0, 100),
        });

        setDocumentData(doc);
        debug("Document loaded/updated, access granted", {
          isOwner,
          isSharedWithUser,
          documentId,
          signatures: doc.signatures?.length || 0,
        });

        // Clear any pending "not found" timeout since we found it
        if (notFoundTimeoutRef.current) {
          clearTimeout(notFoundTimeoutRef.current);
          notFoundTimeoutRef.current = null;
        }

        setIsLoadingDocument(false);
      }
    };

    const loadDocumentById = async () => {
      try {
        const doc = await getDocument(documentId);
        if (cancelled) return;

        if (doc) {
          applyDocument(doc);
          return;
        }

        // Document not found yet. It might be syncing.
        // Don't fail immediately. Wait for a grace period.
        if (!notFoundTimeoutRef.current) {
          console.log(
            "[Editor] Document not found in store, waiting for grace period...",
          );
          notFoundTimeoutRef.current = setTimeout(() => {
            // Double check if it was found in the meantime (though the subscription would handle it)
            // But since we are inside the timeout, we can just set the error now.
            console.warn("[Editor] Document lookup timed out.");
            setDocumentError("Document not found");
            setIsLoadingDocument(false);
            notFoundTimeoutRef.current = null;
          }, 4000); // 4 second grace period for fresh uploads
        }
      } catch (error) {
        if (cancelled) return;
        console.error("[Editor] Failed to load document:", error);
        setDocumentError("Failed to load document");
        setIsLoadingDocument(false);
      }
    };

    void loadDocumentById();

    // Subscribe to collections store to keep the direct document read updated.
    const unsubscribe = $collections.subscribe((collections) => {
      const doc = collections?.documents?.find((d) => d._id === documentId);

      if (doc) {
        applyDocument(doc);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
      if (notFoundTimeoutRef.current) {
        clearTimeout(notFoundTimeoutRef.current);
      }
    };
  }, [documentId, currentUser, previewMode, initialContent]);

  // Get document permissions
  const permissions = useDocumentPermissions(documentData);

  // Check if user is a signer with pending signature request
  const userSignatureRequest = useMemo(() => {
    if (!documentData || !currentUser) return null;
    return documentData.signatureRequests?.find(
      (req) =>
        req.status === "pending" &&
        (req.userId === currentUser.id || req.email === currentUser.email),
    );
  }, [documentData, currentUser]);

  // Check if user has signed
  const hasUserSigned = useMemo(() => {
    if (!documentData || !currentUser) return false;
    return (
      documentData.signatures?.some(
        (sig) =>
          sig.signedBy.userId === currentUser?.id ||
          sig.signedBy.email === currentUser?.email,
      ) || false
    );
  }, [documentData?.signatures, currentUser, documentData]);

  // Check if document is locked (any signature has been applied)
  const isDocumentLocked = useMemo(() => {
    if (!documentData) return false;

    // Lock if any signatures have been applied
    const hasSignatures = (documentData.signatures?.length ?? 0) > 0;

    // Or if any signature marks have been signed
    const hasSignedMarks =
      documentData.signatureMarks?.some((mark) => mark.status === "signed") ??
      false;

    return hasSignatures || hasSignedMarks;
  }, [documentData?.signatures, documentData?.signatureMarks]);

  // Check if document can be unlocked by the current user (owners can always unlock)
  const canUnlockDocument = useMemo(() => {
    return documentData?.owner === currentUser?.id;
  }, [documentData?.owner, currentUser?.id]);

  // State for unlock confirmation dialog
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);

  // Memoize editor props to prevent unnecessary re-renders
  const editorProps = useMemo(
    () => ({
      attributes: {
        class:
          "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[200px]",
      },
    }),
    [],
  );

  const collaborationUserId = currentUser?.id || "anonymous";

  const editor = useEditor(
    {
      immediatelyRender: false,
      shouldRerenderOnTransaction: false,
      autofocus: true, // updated from "start" => true, to enable autofocus
      enableInputRules: false,
      enablePasteRules: true,
      extensions: [
        StarterKit.configure({
          // @ts-expect-error
          history: false,
          heading: false, // Disable default heading, we'll use CustomHeading
          undoRedo: false,
          listItem: false, // Disable to avoid duplicates with explicit ListItem below
          link: false, // Disable to avoid duplicates with explicit Link below
        }),
        CustomHeading.configure({
          levels: [1, 2, 3, 4, 5, 6],
        }),
        TextStyle,
        FontSize,
        FontFamily,
        Color,
        Highlight.configure({
          multicolor: true,
        }),
        ListItem,
        TextAlign.configure({
          types: ["heading", "paragraph"],
          alignments: ["left", "center", "right", "justify"],
          defaultAlignment: "left",
        }),
        Image.configure({
          inline: true,
          allowBase64: true,
        }),
        LineHeight.configure({
          types: ["paragraph", "heading"],
          defaultLineHeight: "1.5",
        }),
        Link.configure({
          openOnClick: true,
          autolink: true,
          HTMLAttributes: {
            target: "_blank",
            rel: "noopener noreferrer nofollow",
          },
        }),
        TableOfContents,
        RedFlag,
        GreenFlag,
        PageBreak,
        TableKit,
        SignatureNode,
        SignatureMark,
        // Conditionally include collaboration extensions only when not in preview mode
        ...(previewMode || !collaborationDoc
          ? []
          : [
              ...(provider
                ? [
                    CollaborationCaret.configure({
                      provider,
                      user: {
                        id: currentUser?.id || "anonymous",
                        name:
                          currentUser?.displayName ||
                          currentUser?.email ||
                          "Anonymous User",
                        color: stringToColor(collaborationUserId),
                      },
                    }),
                  ]
                : []),
              Collaboration.configure({
                document: collaborationDoc,
              }),
              CommentExtension.configure({
                documentId: documentId,
                onCommentClick: (commentId: string) => {
                  // Handler for when a comment mark is clicked - highlight in sidebar
                  handleSidebarCommentClick(commentId);
                },
                onOpenSidebar: () => {
                  // Handler to open sidebar when comment is clicked
                  editorActions.setCommentsSidebarOpen(true);
                },
              }),
            ]),
      ],
      onSelectionUpdate: debounce(({ editor }) => {
        const { view, state } = editor;
        const { from, to } = view.state.selection;

        // Don't show menu if dialog is open
        if (showCommentDialog) return;

        if (from !== to) {
          const selectedText = state.doc.textBetween(from, to, "");
          if (selectedText.trim()) {
            editorActions.setSelectedText(selectedText);
            editorActionsState.setSelectionRange({
              from,
              to,
              text: selectedText,
            });

            // Show menu after selection
            setTimeout(() => {
              const domSelection = window.getSelection();
              if (
                domSelection &&
                domSelection.rangeCount > 0 &&
                !showCommentDialog
              ) {
                const range = domSelection.getRangeAt(0);
                const rect = range.getBoundingClientRect();

                editorActionsState.setSelectionMenuPosition({
                  x: rect.left + rect.width / 2 - 150,
                  y: rect.top - 60,
                });
                editorActionsState.setShowSelectionMenu(true);
              }
            }, 100);
          }
        } else {
          editorActions.setSelectedText("");
          editorActionsState.setShowSelectionMenu(false);
        }
      }, 300),
      onCreate: ({ editor }) => {
        editorActions.setEditor(editor);
        debug(
          "Editor created with extensions:",
          editor.extensionManager.extensions.map((e) => e.name),
        );
      },
      onUpdate: ({ editor, transaction }) => {
        // Handle comment range updates efficiently using the hook
        handleCommentRangeUpdates(editor, transaction);

        // Mark as having unsaved changes
        editorActions.markAsChanged();
      },
      onDestroy: (props) => {
        // Clean up editor instance to prevent memory leaks
        debug("Editor destroyed");
        editorActions.setEditor(null);
      },
      editable: previewMode ? false : permissions.canEdit && !isDocumentLocked,
      editorProps,
    },
    [
      provider,
      permissions.canEdit,
      isDocumentLocked,
      previewMode,
      collaborationUserId,
      collaborationDoc,
    ],
  ); // Recreate when provider becomes available or pagination config changes

  // Properly clean up editor instance on unmount
  useEffect(() => {
    return () => {
      if (editor && !editor.isDestroyed) {
        editor.destroy();
        editorActions.setEditor(null);
      }
    };
  }, [editor]);

  // Update collaboration user info when currentUser changes
  useEffect(() => {
    if (!provider?.awareness || !currentUser) return;

    const userName =
      currentUser.displayName || currentUser.email || "Anonymous User";
    const userId = currentUser.id || "anonymous";

    // Update awareness with user info
    provider.awareness.setLocalStateField("user", {
      id: userId,
      name: userName,
      color: stringToColor(userId),
    });

    debug("Updated collaboration user info:", { id: userId, name: userName });
  }, [provider, currentUser]);

  // Sync saved signature marks back into the editor when document data changes
  useEffect(() => {
    // @ts-expect-error
    if (!editor || editor.isDestroyed || !documentData?.signatureMarks) return;

    // Helper function to extract signature marks from editor content
    const extractSignatureMarksFromEditor = (editor: any) => {
      if (!editor || editor.isDestroyed) return [];

      const marks: any[] = [];
      const { doc } = editor.state;

      doc.nodesBetween(0, doc.content.size, (node: any) => {
        if (node.type.name === "signatureMark") {
          marks.push(node.attrs);
        }
      });

      return marks;
    };

    // @ts-expect-error
    const dbMarks = documentData.signatureMarks;
    const editorMarks = extractSignatureMarksFromEditor(editor);

    debug(
      "[SyncMarks] DB has",
      dbMarks.length,
      "marks, editor has",
      editorMarks.length,
    );

    // Only sync if there are differences in status
    let hasChanges = false;
    const editorMarkMap = new Map(editorMarks.map((m) => [m.id, m]));

    // Check if any mark status has changed
    for (const dbMark of dbMarks) {
      const editorMark = editorMarkMap.get(dbMark.id);
      if (editorMark && editorMark.status !== dbMark.status) {
        hasChanges = true;
        break;
      }
    }

    // Only perform sync if there are actual changes
    if (hasChanges) {
      dbMarks.forEach((dbMark: any) => {
        const editorMark = editorMarkMap.get(dbMark.id);

        // If mark status changed (pending->signed), update it
        if (editorMark && editorMark.status !== dbMark.status) {
          debug(
            "[SyncMarks] Syncing mark",
            dbMark.id,
            "from",
            editorMark.status,
            "to",
            dbMark.status,
          );
          editor.commands.updateSignatureMark(dbMark.id, {
            status: dbMark.status,
            signature: dbMark.signature,
          });
        }
      });
    }
    // @ts-expect-error
  }, [editor, documentData?.signatureMarks]);

  // Expose pending signers to window for inline mark context menu access
  useEffect(() => {
    if (typeof window !== "undefined" && documentData?.signatureRequests) {
      const pendingSigners = documentData.signatureRequests.filter(
        (req) => req.status === "pending",
      );
      (window as any).__lexaPendingSigners = pendingSigners;
    }
    // Expose whether current user can manage marks (editors/owners when document unlocked)
    if (typeof window !== "undefined") {
      (window as any).__lexaCanManageMarks =
        permissions.canEdit && !isDocumentLocked;
    }
  }, [documentData?.signatureRequests, permissions.canEdit, isDocumentLocked]);

  // Load initial content when editor and document are ready
  useEffect(() => {
    if (!editor) {
      console.log("[Editor] Waiting for editor to initialize...");
      return;
    }

    const content = documentData?.pages?.[0]?.content;
    if (!content) return;

    const validationResult = validateTipTapDocument(content);

    if (!validationResult.valid) {
      console.error("[Editor] Content validation failed:", {
        errors: validationResult.errors,
        warnings: validationResult.warnings,
      });

      showToast.error(
        "Document Loading Error",
        "This document has structural issues and may not display correctly.",
      );
    } else if (validationResult.warnings.length > 0) {
      console.warn("[Editor] Content has warnings:", validationResult.warnings);
    } else {
      console.log("[Editor] Content validation passed:", {
        nodes: validationResult.metadata.nodeCount,
        images: validationResult.metadata.imageCount,
        hasContent: validationResult.metadata.hasContent,
      });
    }

    let currentContent: string;
    let currentText: string;

    try {
      currentContent = editor.getHTML();
      currentText = editor.getText().trim();
    } catch (error) {
      console.log("[Editor] Editor not fully ready, skipping content load");
      return;
    }

    const isEmpty =
      currentText.length === 0 ||
      currentContent === "<p></p>" ||
      currentContent === "";

    if (isEmpty) {
      console.log("[Editor] Loading content into empty editor", {
        contentType: typeof content,
        validationPassed: validationResult.valid,
        providerSynced: provider?.synced,
      });

      setTimeout(() => {
        if (!editor || editor.isDestroyed) {
          console.log("[Editor] Editor destroyed, aborting content load");
          return;
        }

        if (!editor.view || !editor.view.dom) {
          console.log("[Editor] Editor view not ready, aborting content load");
          return;
        }

        try {
          editor.commands.setContent(content);
          console.log("[Editor] Content loaded successfully", {
            htmlLength: editor.getHTML().length,
            textLength: editor.getText().length,
          });
        } catch (error) {
          console.error("[Editor] Failed to set content:", error);
          showToast.error(
            "Content Load Failed",
            "Could not load the document content. Try refreshing the page.",
          );
        }
      }, 500);
    } else {
      debug("Editor already has content, skipping load", {
        currentTextLength: currentText.length,
      });
    }
  }, [editor, documentData?.pages?.[0]?.content, provider?.synced]);

  // Yjs-based save state
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Save Yjs document state to Firestore
  const saveYjsDocument = useCallback(async () => {
    if (!yDocRef.current || !documentId) return;

    try {
      setSaveStatus("saving");
      setErrorMessage(null);

      const yDoc = yDocRef.current;
      const stateVector = Y.encodeStateAsUpdate(yDoc);
      const base64Content = btoa(String.fromCharCode(...stateVector));

      const success = await updateDocument(documentId, {
        pages: [
          { id: "1", content: base64Content, format: "html", pageNumber: 1 },
        ],
        updatedAt: new Date(),
      });

      if (success) {
        setSaveStatus("saved");
        setLastSaved(new Date());
        editorActions.markAsSaved();
      } else {
        throw new Error("Update operation failed");
      }
    } catch (error) {
      console.error("Failed to save Yjs document:", error);
      setErrorMessage(error instanceof Error ? error.message : "Unknown error");
      setSaveStatus("error");
      editorActions.saveFailed();
    }
  }, [documentId]);

  // Debounced save
  const debouncedSaveYjs = useMemo(
    () => debounce(() => saveYjsDocument(), 2000),
    [saveYjsDocument],
  );

  // Force save function
  const forceSave = useCallback(async () => {
    await saveYjsDocument();
  }, [saveYjsDocument]);

  // Listen to editor updates and trigger debounced save
  useEffect(() => {
    if (!editor || !documentData || isSignaturePanelOpen) return;

    const handleUpdate = () => {
      debouncedSaveYjs();
    };

    editor.on("update", handleUpdate);
    return () => {
      editor.off("update", handleUpdate);
    };
  }, [editor, documentData, debouncedSaveYjs, isSignaturePanelOpen]);

  // Clear saved status after a delay
  useEffect(() => {
    if (saveStatus === "saved") {
      const timer = setTimeout(() => setSaveStatus("idle"), 3000);
      return () => clearTimeout(timer);
    }
  }, [saveStatus]);

  // Sync save status to global state for header display
  useEffect(() => {
    editorActions.setSaveStatus(saveStatus, lastSaved, errorMessage);
  }, [saveStatus, lastSaved, errorMessage]);

  // Memoize title change handler
  const _handleTitleChange = useCallback((newTitle: string) => {
    setDocumentData((prev) => (prev ? { ...prev, title: newTitle } : null));
  }, []);

  // Handle template selection
  const _handleTemplateSelect = useCallback(
    (templateContent: string, templateTitle: string) => {
      // Check that editor is fully initialized following codebase patterns
      if (!editor || editor.isDestroyed) {
        console.warn("[Editor] Cannot apply template - editor destroyed");
        return;
      }

      // Additional check for view availability
      if (!editor.view || !editor.view.dom) {
        console.warn("[Editor] Cannot apply template - editor view not ready");
        return;
      }

      try {
        editor.commands.setContent(templateContent);
        debug("Template content applied to editor:", templateTitle);
      } catch (error) {
        console.error("[Editor] Failed to apply template content:", error);
      }
    },
    [editor],
  );

  // Selection menu handlers
  const handleCommentClick = useCallback(() => {
    editorActionsState.setShowSelectionMenu(false);
    setShowCommentDialog(true);
    editorActions.setCommentsSidebarOpen(true);
  }, []);

  const handleExplainClick = useCallback(async () => {
    if (!editorState.selectionRange?.text || !editor) return;
    editorActionsState.setShowSelectionMenu(false);

    const { from, to } = editorState.selectionRange;

    try {
      editorUIState.set({ ...editorUIState.get(), aiProcessing: "explaining" });

      const response = await fetch(
        process.env.NEXT_PUBLIC_AI_BASE_URL + "/explain",
        {
          method: "POST",
          headers: {
            accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: editorState.selectionRange?.text,
            explanation_type: "detailed",
            target_audience: "general",
          }),
        },
      );

      if (!response.ok) {
        console.error(
          "Failed to explain: AI service returned",
          response.status,
        );
        return;
      }
      const data = await response.json();
      editor
        .chain()
        .focus()
        .deleteRange({ from, to })
        .insertContentAt(from, data.explanation)
        .run();
    } catch (error) {
      console.error("Failed to explain:", error);
    } finally {
      editorUIState.set({ ...editorUIState.get(), aiProcessing: null });
    }
  }, [editorState.selectionRange, editor]);

  const handleAskLoomLegalClick = useCallback(() => {
    if (!editorState.selectionRange?.text) return;
    editorActionsState.setShowSelectionMenu(false);
    editorActions.setAIPanelOpen(true);
    aiChatActions.setInputValue(editorState.selectionRange.text);
  }, [editorState.selectionRange]);

  const handleSummarizeClick = useCallback(async () => {
    if (!editorState.selectionRange?.text || !editor) return;
    editorActionsState.setShowSelectionMenu(false);

    const { from, to } = editorState.selectionRange;

    try {
      editorUIState.set({
        ...editorUIState.get(),
        aiProcessing: "summarizing",
      });

      const response = await fetch(
        process.env.NEXT_PUBLIC_AI_BASE_URL + "/summarize",
        {
          method: "POST",
          headers: {
            accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: editorState.selectionRange?.text,
            summary_type: "general",
          }),
        },
      );

      if (!response.ok) {
        console.error(
          "Failed to summarize: AI service returned",
          response.status,
        );
        return;
      }
      const data = await response.json();
      editor
        .chain()
        .focus()
        .deleteRange({ from, to })
        .insertContentAt(from, data.summary)
        .run();
    } catch (error) {
      console.error("Failed to summarize:", error);
    } finally {
      editorUIState.set({ ...editorUIState.get(), aiProcessing: null });
    }
  }, [editorState.selectionRange, editor]);

  const handleAnalyzeClick = useCallback(async () => {
    if (!editorState.selectionRange?.text || !editor) return;
    editorActionsState.setShowSelectionMenu(false);

    const { from, to } = editorState.selectionRange;

    try {
      editorUIState.set({ ...editorUIState.get(), aiProcessing: "analyzing" });

      const response = await fetch(
        process.env.NEXT_PUBLIC_AI_BASE_URL + "/analyze-contract",
        {
          method: "POST",
          headers: {
            accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            html_content: editorState.selectionRange?.text,
            perspective: "client",
            contract_type: "general",
          }),
        },
      );

      if (!response.ok) {
        console.error(
          "Failed to analyze contract: AI service returned",
          response.status,
        );
        return;
      }
      const data = await response.json();

      // Apply inline marks for flags
      const docText = editor.state.doc.textBetween(from, to, "");

      // Apply red flags
      if (data.red_flags?.length > 0) {
        data.red_flags.forEach((flag: any) => {
          const flagText = flag.flagged_text;
          const flagIndex = docText.indexOf(flagText);
          if (flagIndex !== -1) {
            const flagFrom = from + flagIndex;
            const flagTo = flagFrom + flagText.length;
            editor
              .chain()
              .focus()
              .setTextSelection({ from: flagFrom, to: flagTo })
              .setRedFlag({
                reason: flag.reason,
                severity: flag.severity,
                recommendation: flag.recommendation,
              })
              .run();
          }
        });
      }

      // Apply green flags
      if (data.green_flags?.length > 0) {
        data.green_flags.forEach((flag: any) => {
          const flagText = flag.flagged_text;
          const flagIndex = docText.indexOf(flagText);
          if (flagIndex !== -1) {
            const flagFrom = from + flagIndex;
            const flagTo = flagFrom + flagText.length;
            editor
              .chain()
              .focus()
              .setTextSelection({ from: flagFrom, to: flagTo })
              .setGreenFlag({
                reason: flag.reason,
                severity: flag.severity,
              })
              .run();
          }
        });
      }

      setAnalysisData(data);
      setShowAnalysisDialog(true);
    } catch (error) {
      console.error("Failed to analyze:", error);
    } finally {
      editorUIState.set({ ...editorUIState.get(), aiProcessing: null });
    }
  }, [editorState.selectionRange, editor]);

  // Comment handlers
  const handleCreateComment = useCallback(
    async (content: string) => {
      if (!editorState.selectionRange || !documentId || isCreatingComment)
        return;

      setIsCreatingComment(true);

      try {
        const commentId = await createComment({
          documentId,
          content,
          range: {
            from: editorState.selectionRange.from,
            to: editorState.selectionRange.to,
          },
        });

        if (commentId) {
          setShowCommentDialog(false);
          setSelectionRange(null);
          setActiveCommentId(commentId);
          editorActions.setCommentsSidebarOpen(true);
        }
      } catch (error) {
        console.error("Failed to create comment:", error);
      } finally {
        setIsCreatingComment(false);
      }
    },
    [editorState.selectionRange, documentId, createComment, isCreatingComment],
  );

  const handleSidebarCommentClick = useCallback(
    (commentId: string) => {
      setActiveCommentId(commentId);
      const comment = getComment(commentId);

      if (comment && editor && editor.view) {
        // Validate comment range before navigating
        const docSize = editor.state.doc.content.size;
        const isValidRange =
          comment.range.from >= 0 &&
          comment.range.to <= docSize &&
          comment.range.from < comment.range.to;

        if (!isValidRange) {
          console.warn(
            "Comment has invalid range, skipping navigation:",
            comment.id,
          );
          return;
        }

        // Hide selection menu before jumping to comment
        editorActionsState.setShowSelectionMenu(false);

        // Focus editor and scroll to the comment range
        editor.view.focus();
        editor.commands.setTextSelection({
          from: comment.range.from,
          to: comment.range.to,
        });

        // Scroll into view
        editor.commands.scrollIntoView();
      }
    },
    [getComment, editor],
  );

  const handleResolveComment = useCallback(
    async (commentId: string) => {
      try {
        const success = await resolveComment(commentId);
        if (success) {
          setActiveCommentId(null);
        }
      } catch (error) {
        console.error("Failed to resolve comment:", error);
      }
    },
    [resolveComment],
  );

  const handleDeleteComment = useCallback(
    async (commentId: string) => {
      try {
        const success = await deleteComment(commentId);
        if (success) {
          setActiveCommentId(null);
        }
      } catch (error) {
        console.error("Failed to delete comment:", error);
      }
    },
    [deleteComment],
  );

  const handleEditComment = useCallback(
    async (commentId: string, content: string) => {
      await updateComment(commentId, content);
    },
    [updateComment],
  );

  const handleReplyComment = useCallback(
    async (commentId: string, content: string) => {
      await addReply({ commentId, content });
    },
    [addReply],
  );

  // Handle signature mark click - open signature panel to sign
  const handleMarkClick = useCallback(
    (markId: string) => {
      if (!currentUser) return;

      // Try to get mark from state first, if not found extract from editor
      let mark = signatureMarks.find((m) => m.id === markId);

      // Fallback: extract from editor if not in state
      if (!mark && editor && !editor.isDestroyed) {
        const editorMarks = extractSignatureMarksFromEditor(editor);
        mark = editorMarks.find((m) => m.id === markId);
      }

      if (!mark) {
        console.warn("[HandleMarkClick] Mark not found:", markId);
        return;
      }

      // Check if mark is assigned to current user
      const isAssigned =
        mark.assignedTo?.email === currentUser.email ||
        mark.assignedTo?.email === "unassigned";

      if (!isAssigned) {
        console.warn(
          "[HandleMarkClick] Mark not assigned to user:",
          mark.assignedTo?.email,
          "vs",
          currentUser.email,
        );
        return;
      }

      // Check if already signed
      if (mark.status === "signed") {
        console.warn("[HandleMarkClick] Mark already signed");
        return;
      }

      debug("[HandleMarkClick] Opening panel for mark:", {
        markId,
        type: mark.type,
      });

      // Open signature panel
      if (currentUser?.email) {
        setSignatureContext({
          type: mark.type,
          // @ts-expect-error
          email: currentUser.email,
          markId,
        });
        setIsSignaturePanelOpen(true);
      }
    },
    [signatureMarks, currentUser, editor],
  );

  // Set up event listener for signature mark clicks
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

  const handleSignatureComplete = useCallback(
    async (dataUrl: string, signatureType: "signature" | "initial") => {
      if (!documentData || !currentUser || !editor) return;

      const markId = signatureContext?.markId;
      const pendingMarkIds = signatureContext?.pendingMarkIds;
      const bulkSign = signatureContext?.bulkSign;

      if (!markId) return;

      // Create signature data
      const newSignature = {
        id: nanoid(),
        type: signatureType,
        dataUrl,
        signedBy: {
          userId: currentUser.id,
          email: currentUser.email || "unknown@example.com",
          name: currentUser.displayName || currentUser.email || "Anonymous",
        },
        signedAt: new Date().toISOString(),
      };

      // Determine which marks to sign
      // If bulkSign is true and we have pendingMarkIds, sign all of them
      // Otherwise, sign just the single mark that was clicked
      const marksToSign =
        bulkSign && pendingMarkIds ? pendingMarkIds : [markId];

      // Update all applicable marks in editor
      console.log(
        "[SignatureComplete] Updating marks:",
        marksToSign,
        newSignature,
      );
      let updateCount = 0;
      for (const mId of marksToSign) {
        const updateSuccess = editor.commands.updateSignatureMark(mId, {
          status: "signed",
          // @ts-expect-error
          signature: newSignature,
        });
        if (updateSuccess) {
          updateCount++;
        }
      }

      if (updateCount === 0) {
        console.error(
          "[SignatureComplete] Failed to update any signature marks in editor",
        );
        setSignatureContext(null);
        return;
      }
      console.log(
        "[SignatureComplete]",
        updateCount,
        "mark(s) updated successfully in editor",
      );

      // Add signature to document signatures array (only once, used for all marks)
      const updatedSignatures = [
        ...(documentData.signatures || []),
        newSignature,
      ];

      // Update signature request status if applicable (mark entire request as signed)
      const updatedSignatureRequests = documentData.signatureRequests?.map(
        (req) =>
          (req.userId === currentUser.id || req.email === currentUser.email) &&
          req.status === "pending"
            ? { ...req, status: "signed" as const }
            : req,
      );

      // Extract all current marks from editor (after update)
      setTimeout(() => {
        const currentMarks = extractSignatureMarksFromEditor(editor);

        // Save to database
        updateDocument(documentData._id, {
          // @ts-expect-error
          signatures: updatedSignatures,
          // @ts-expect-error
          signatureMarks: currentMarks,
          signatureRequests: updatedSignatureRequests,
        }).then((success) => {
          if (success) {
            // Mark as saved since signature update was successful
            editorActions.markAsSaved();
          }
        });
      }, 0);

      setSignatureContext(null);
    },
    [documentData, currentUser, editor, updateDocument, signatureContext],
  );

  const handleUnlockDocument = useCallback(async () => {
    if (!documentData || !canUnlockDocument || !editor) return;

    // Reset signature marks to pending status
    const currentMarks = extractSignatureMarksFromEditor(editor);
    const resetMarks = currentMarks.map((mark: any) => ({
      ...mark,
      status: "pending",
      signature: undefined,
    }));

    // Reset signature requests to 'pending' status
    const resetRequests =
      documentData.signatureRequests?.map((request) => ({
        ...request,
        status: "pending" as const,
      })) || [];

    // Update marks in editor
    currentMarks.forEach((mark: any) => {
      editor.commands.updateSignatureMark(mark.id, {
        status: "pending",
        signature: undefined,
      });
    });

    const success = await updateDocument(documentData._id, {
      signatures: [],
      // @ts-expect-error
      signatureMarks: resetMarks,
      signatureRequests: resetRequests,
    });

    if (success) {
      // Mark as saved since unlock operation was successful
      editorActions.markAsSaved();
    }

    setShowUnlockDialog(false);
  }, [documentData, canUnlockDocument, editor, updateDocument]);

  // Add keyboard shortcut for manual save (Ctrl+S)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "s") {
        event.preventDefault();
        forceSave();
        debug("Manual save triggered via Ctrl+S");
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [forceSave]);

  // Hover handler for flags
  useEffect(() => {
    const handleFlagHover = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      // Check if hovering over a flag
      const redFlag = target.closest("[data-red-flag]");
      const greenFlag = target.closest("[data-green-flag]");

      if (redFlag) {
        const reason = redFlag.getAttribute("data-reason") || "";
        const severity = redFlag.getAttribute("data-severity") || "medium";
        const recommendation =
          redFlag.getAttribute("data-recommendation") || "";
        const rect = redFlag.getBoundingClientRect();

        setFlagTooltip({
          isOpen: true,
          type: "red",
          reason,
          severity,
          recommendation,
          position: { x: rect.left, y: rect.bottom + 5 },
        });
      } else if (greenFlag) {
        const reason = greenFlag.getAttribute("data-reason") || "";
        const severity = greenFlag.getAttribute("data-severity") || "medium";
        const rect = greenFlag.getBoundingClientRect();

        setFlagTooltip({
          isOpen: true,
          type: "green",
          reason,
          severity,
          position: { x: rect.left, y: rect.bottom + 5 },
        });
      } else if (!target.closest("[data-flag-tooltip]")) {
        setFlagTooltip(null);
      }
    };

    document.addEventListener("mouseover", handleFlagHover);
    return () => document.removeEventListener("mouseover", handleFlagHover);
  }, []);

  // Click outside handler to close selection menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      // Don't close if clicking on the menu itself or dialog
      if (
        target.closest("[data-selection-menu]") ||
        target.closest('[role="dialog"]')
      ) {
        return;
      }

      editorActionsState.setShowSelectionMenu(false);
    };

    if (editorState.showSelectionMenu) {
      // Use a slight delay to prevent immediate closing
      const timeoutId = setTimeout(() => {
        document.addEventListener("mousedown", handleClickOutside);
      }, 100);

      return () => {
        clearTimeout(timeoutId);
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [editorState.showSelectionMenu]);

  // Cleanup YJS document on unmount
  useEffect(() => {
    return () => {
      if (yDocRef.current) {
        yDocRef.current.destroy();
        yDocRef.current = null;
      }
      if (selectionTimeoutRef.current) {
        clearTimeout(selectionTimeoutRef.current);
      }
      // Reset any drag state
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, []);

  /**
   * Helper function: Calculate responsive right margin based on open sidebars
   * Sidebars: Signatures (320px), Comments (320px), AI Chat (320px)
   * Mobile (< md): No margin (sidebars overlay)
   * Desktop (md+): Apply margin to push content
   * Returns tailwind margin class
   * Memoized to avoid recalculation on every render
   */
  const getSidebarMargin = useMemo(() => {
    const sigsOpen = isSignatureSidebarOpen ? 1 : 0;
    const commentsOpen = isCommentsSidebarOpen ? 1 : 0;
    const aiOpen = editorState.isAIPanelOpen ? 1 : 0;
    const totalOpen = sigsOpen + commentsOpen + aiOpen;

    if (totalOpen === 0) return "md:mr-0";
    if (totalOpen === 1) return "md:mr-80"; // 320px
    if (totalOpen === 2) return "md:mr-[640px]"; // 640px
    return "md:mr-[960px]"; // 960px (all 3 sidebars)
  }, [
    isSignatureSidebarOpen,
    isCommentsSidebarOpen,
    editorState.isAIPanelOpen,
  ]);

  // Show loading state while document is loading
  if (isLoadingDocument) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading document...</p>
        </div>
      </div>
    );
  }

  if (documentError || !documentData) {
    return (
      <div className="flex items-center justify-center flex-1 min-h-full">
        <p className="text-muted-foreground">
          {documentError || "Document not found"}
        </p>
      </div>
    );
  }

  return (
    <Fragment>
      {/* Editor Toolbar - Original Layout (Formatting Only) - Hidden in preview mode */}
      {!previewMode && (
        <div
          className={cn(
            "sticky top-0 z-[40] bg-sidebar shadow-sm- border-b transition-all duration-300 ease-in-out",
            getSidebarMargin,
          )}
        >
          <div className="w-full">
            <div className="flex items-center w-full py-1 gap-2">
              <div className="flex-1 min-w-0">
                {permissions.canEdit && !isDocumentLocked && (
                  <Suspense
                    fallback={
                      <div className="h-12 bg-neutral-200 animate-pulse" />
                    }
                  >
                    <EditorControls
                      canEdit={permissions.canEdit}
                      forceSave={forceSave}
                      saveStatus={saveStatus}
                    />
                  </Suspense>
                )}
                {isDocumentLocked && (
                  <div className="flex items-center gap-2 px-4 py-2 text-sm">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      Document is locked - Signature(s) applied
                    </span>
                    {canUnlockDocument && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowUnlockDialog(true)}
                          className="ml-2"
                        >
                          Unlock Document
                        </Button>

                        {/* Confirmation Dialog for Unlocking */}
                        <Dialog
                          open={showUnlockDialog}
                          onOpenChange={setShowUnlockDialog}
                        >
                          <DialogContent className="bg-background border border-border shadow-lg">
                            <DialogHeader>
                              <DialogTitle>Confirm Document Unlock</DialogTitle>
                              <DialogDescription>
                                This action will clear all signatures and revert
                                the document to its unsigned state. All
                                signature marks will be converted back to
                                pending status.
                              </DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                              <Button
                                variant="outline"
                                onClick={() => setShowUnlockDialog(false)}
                              >
                                Cancel
                              </Button>
                              <Button
                                variant="destructive"
                                onClick={handleUnlockDocument}
                              >
                                Confirm Unlock
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Document Content Area */}
      <div ref={editorContainerRef}>
        <EditorPageContainer showDebug={false}>
          <EditorContent editor={editor} className="w-full" />
        </EditorPageContainer>
      </div>

      {/* Status Bar - Hidden in preview mode */}
      {!previewMode && (
        <div
          className={cn(
            "sticky bottom-0 bg-background/10 backdrop-blur-sm border-t transition-all duration-300",
            getSidebarMargin,
          )}
        >
          <Suspense
            fallback={<div className="h-8 bg-neutral-100 animate-pulse" />}
          >
            <EditorStatusBar />
          </Suspense>
        </div>
      )}

      {/* AI Components - Hidden in preview mode */}
      {!previewMode && (
        <>
          <Suspense fallback={null}>
            <EditorAIChatPanel
              canEdit={permissions.canEdit}
              isDocumentLocked={isDocumentLocked}
            />
          </Suspense>
        </>
      )}

      {/* Floating Sign Button for Signers - Hidden in preview mode */}
      {!previewMode && userSignatureRequest && !hasUserSigned && (
        <button
          onClick={() => {
            // Get all pending marks assigned to current user
            const myPendingMarks = signatureMarks.filter(
              (mark) =>
                mark.status === "pending" &&
                mark.assignedTo?.email === currentUser?.email,
            );

            // If user has pending marks, set context for bulk signing
            if (myPendingMarks.length > 0) {
              // Set context with first mark (will allow bulk signing after)
              setSignatureContext({
                type: myPendingMarks[0].type,
                email: currentUser?.email || "",
                markId: myPendingMarks[0].id,
                bulkSign: true, // Flag to allow applying to all pending marks
                pendingMarkIds: myPendingMarks.map((m) => m.id),
              });
            }
            setIsSignaturePanelOpen(true);
          }}
          className={cn(
            "fixed bottom-24 z-50 bg-sidebar text-foreground",
            "rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105",
            "flex items-center gap-3 px-5 py-3 font-medium group",
            "border border-border",
            (() => {
              const sigsOpen = isSignatureSidebarOpen ? 1 : 0;
              const commentsOpen = isCommentsSidebarOpen ? 1 : 0;
              const aiOpen = editorUIState.get().isAIPanelOpen ? 1 : 0;
              const totalOpen = sigsOpen + commentsOpen + aiOpen;
              if (totalOpen === 0) return "right-6";
              if (totalOpen === 1) return "right-[336px]"; // 320px + 16px
              if (totalOpen === 2) return "right-[656px]"; // 640px + 16px
              return "right-[976px]"; // 960px + 16px
            })(),
          )}
        >
          <PenTool className="w-5 h-5 group-hover:rotate-6 transition-transform" />
          <span className="text-sm">Sign Document</span>
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse border border-white"></div>
        </button>
      )}

      {/* Selection Menu - Hidden in preview mode */}
      {!previewMode && (
        <>
          {/* @ts-ignore */}
          <SelectionMenu
            isVisible={editorState.showSelectionMenu}
            position={editorState.selectionMenuPosition}
            onComment={handleCommentClick}
            // @ts-expect-error
            onExplain={permissions.canEdit ? handleExplainClick : undefined}
            // @ts-expect-error
            onAskLoomLegal={
              permissions.canEdit && !isDocumentLocked
                ? handleAskLoomLegalClick
                : undefined
            }
            onSummarize={permissions.canEdit ? handleSummarizeClick : undefined}
            onAnalyze={permissions.canEdit ? handleAnalyzeClick : undefined}
          />

          {/* Analysis Dialog - Only for editors */}
          {permissions.canEdit && (
            <AnalysisDialog
              isOpen={showAnalysisDialog}
              onClose={() => setShowAnalysisDialog(false)}
              data={analysisData}
            />
          )}

          {/* Collaboration Avatars */}
          <CollaborationAvatars provider={provider} />

          {/* Comment Dialog */}
          <CommentDialog
            isOpen={showCommentDialog}
            selectedText={editorState.selectionRange?.text || ""}
            onClose={() => {
              setShowCommentDialog(false);
              editorActionsState.setSelectionRange(null);
            }}
            onSubmit={handleCreateComment}
            isSubmitting={isCreatingComment}
          />
        </>
      )}

      {/* Flag Tooltip - Hidden in preview mode */}
      {!previewMode && flagTooltip && (
        <div
          data-flag-tooltip
          className="fixed z-50 bg-background border border-border shadow-lg rounded-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150"
          style={{
            left: flagTooltip.position.x,
            top: flagTooltip.position.y,
            maxWidth: "320px",
          }}
          onMouseEnter={() => {}}
          onMouseLeave={() => setFlagTooltip(null)}
        >
          <div
            className={`p-3 ${flagTooltip.type === "red" ? "bg-red-50" : "bg-green-50"}`}
          >
            <div className="flex items-start gap-2">
              {flagTooltip.type === "red" ? (
                <span className="text-red-600 font-bold text-lg">🚩</span>
              ) : (
                <span className="text-green-600 font-bold text-lg">✅</span>
              )}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4
                    className={`font-semibold text-xs ${flagTooltip.type === "red" ? "text-red-900" : "text-green-900"}`}
                  >
                    {flagTooltip.type === "red" ? "Red Flag" : "Green Flag"}
                  </h4>
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded ${
                      flagTooltip.severity === "high"
                        ? "bg-red-200 text-red-800"
                        : flagTooltip.severity === "medium"
                          ? "bg-yellow-200 text-yellow-800"
                          : "bg-blue-200 text-blue-800"
                    }`}
                  >
                    {flagTooltip.severity}
                  </span>
                </div>
                <p
                  className={`text-xs leading-relaxed ${flagTooltip.type === "red" ? "text-red-800" : "text-green-800"}`}
                >
                  {flagTooltip.reason}
                </p>
                {flagTooltip.recommendation && flagTooltip.type === "red" && (
                  <div className="mt-2 pt-2 border-t border-red-200">
                    <p className="text-xs font-medium text-red-900 mb-0.5">
                      💡 Recommendation:
                    </p>
                    <p className="text-xs text-red-700 leading-relaxed">
                      {flagTooltip.recommendation}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comments Sidebar - Hidden in preview mode */}
      {!previewMode && (
        <CommentsSidebar
          comments={comments}
          isOpen={isCommentsSidebarOpen}
          onClose={() => editorActions.setCommentsSidebarOpen(false)}
          onCommentClick={handleSidebarCommentClick}
          onResolve={handleResolveComment}
          onDelete={handleDeleteComment}
          onEdit={handleEditComment}
          onReply={handleReplyComment}
          currentUserId={currentUser?.id || ""}
          activeCommentId={activeCommentId}
        />
      )}

      {/* Signature Sidebar - Hidden in preview mode */}
      {!previewMode &&
        ((permissions.canEdit && !isDocumentLocked) ||
          userSignatureRequest) && (
          <SignatureSidebar
            document={documentData}
            signatureRequests={documentData?.signatureRequests}
            signatureMarks={signatureMarks}
            canAddMarks={permissions.canEdit && !isDocumentLocked}
            isDocumentLocked={isDocumentLocked}
          />
        )}

      {/* Signature Panel - Hidden in preview mode */}
      {!previewMode && (
        <SignaturePanel
          isOpen={isSignaturePanelOpen}
          onClose={() => {
            setIsSignaturePanelOpen(false);
            setSignatureContext(null);
            // Ensure editor returns to normal state and is focused
            if (editor) {
              editor.commands.focus();
            }
          }}
          onPlaceSignature={(dataUrl, signatureType) =>
            handleSignatureComplete(dataUrl, signatureType)
          }
          document={documentData}
          signatureCount={documentData?.signatures?.length || 0}
          isSignatureRequest={!!userSignatureRequest}
          signatureType={signatureContext?.type}
          zoneEmail={signatureContext?.email}
          affectedZonesCount={1}
          signatureContext={signatureContext}
        />
      )}
      {/* Page Settings Dialog */}
      <PageSettingsDialog />
    </Fragment>
  );
};

export default DocumentEditor;
