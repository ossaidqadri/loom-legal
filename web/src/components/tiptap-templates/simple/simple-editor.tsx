"use client";

import { CharacterCount } from "@tiptap/extension-character-count";
import { Placeholder } from "@tiptap/extension-placeholder";
import { type Editor, Tiptap, useEditor, useEditorState } from "@tiptap/react";
import { useEffect, useMemo, useRef, useState } from "react";
// --- Tiptap Node ---
import { ImageUploadNode } from "@/components/tiptap-node/image-upload-node/image-upload-node-extension";
// --- UI Primitives ---
import { Button } from "@/components/tiptap-ui-primitive/button";
import { Spacer } from "@/components/tiptap-ui-primitive/spacer";
import {
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
} from "@/components/tiptap-ui-primitive/toolbar";
import { Input } from "@/components/ui/input";
import "@/components/tiptap-node/blockquote-node/blockquote-node.css";
import "@/components/tiptap-node/code-block-node/code-block-node.css";
import "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node.css";
import "@/components/tiptap-node/list-node/list-node.css";
import "@/components/tiptap-node/image-node/image-node.css";
import "@/components/tiptap-node/heading-node/heading-node.css";
import "@/components/tiptap-node/paragraph-node/paragraph-node.css";

import { cn, debounce } from "@/lib/utils";
import { showToast } from "@/lib/toast";
import { updateDocument } from "@/lib/firestore-service";
import { useDocumentPermissions } from "@/hooks/use-document-permissions";
import { createTemplateTiptapExtensions } from "@/lib/tiptap-template-extensions";
import type { TiptapJsonDocument } from "@shared-types/api/templates";
import {
  FileMenu,
  EditMenu,
  ViewMenu,
  InsertMenu,
  ToolsMenu,
} from "@/components/editor/file-menu";
import { AIFab } from "@/components/editor/ai-fab";
import { MessagesSquare, Share, Sparkles, Star } from "lucide-react";
import type { AuthState } from "@/state/auth";
// --- Pagination ---
import { PaginationPlus } from "tiptap-pagination-plus";
import { CommentsSidebar } from "@/components/editor/comments/comments-sidebar";
import { EditorAIChatPanel } from "@/components/editor/editor-ai-chat-panel";
// --- Icons ---
import { ArrowLeftIcon } from "@/components/tiptap-icons/arrow-left-icon";
import { HighlighterIcon } from "@/components/tiptap-icons/highlighter-icon";
import { LinkIcon } from "@/components/tiptap-icons/link-icon";
// --- Components ---
import { BlockquoteButton } from "@/components/tiptap-ui/blockquote-button";
import { CodeBlockButton } from "@/components/tiptap-ui/code-block-button";
import {
  ColorHighlightPopover,
  ColorHighlightPopoverButton,
  ColorHighlightPopoverContent,
} from "@/components/tiptap-ui/color-highlight-popover";
import { HeaderFooterDialog } from "@/components/tiptap-ui/header-footer-dialog";
// --- Tiptap UI ---
import { HeadingDropdownMenu } from "@/components/tiptap-ui/heading-dropdown-menu";
import { ImageUploadButton } from "@/components/tiptap-ui/image-upload-button";
import {
  LinkButton,
  LinkContent,
  LinkPopover,
} from "@/components/tiptap-ui/link-popover";
import { ListDropdownMenu } from "@/components/tiptap-ui/list-dropdown-menu";
import { MarkButton } from "@/components/tiptap-ui/mark-button";
import { PageSetup } from "@/components/tiptap-ui/page-setup";
// --- Pagination UI ---
import { PageSizeSelect } from "@/components/tiptap-ui/page-size-select";
import { TextAlignButton } from "@/components/tiptap-ui/text-align-button";
import { UndoRedoButton } from "@/components/tiptap-ui/undo-redo-button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useCursorVisibility } from "@/hooks/use-cursor-visibility";
// --- Hooks ---
import { useIsBreakpoint } from "@/hooks/use-is-breakpoint";
import { usePaginationConfig } from "@/hooks/use-pagination-config";
import { useWindowSize } from "@/hooks/use-window-size";

// --- Lib ---
import { handleImageUpload, MAX_FILE_SIZE } from "@/lib/tiptap-utils";

// --- Styles ---
import "@/components/tiptap-templates/simple/simple-editor.css";

import content from "@/components/tiptap-templates/simple/data/content.json";

const EMPTY_DOCUMENT: TiptapJsonDocument = {
  type: "doc",
  content: [
    {
      type: "paragraph",
    },
  ],
};

function isTiptapDocument(value: unknown): value is TiptapJsonDocument {
  return (
    !!value &&
    typeof value === "object" &&
    (value as { type?: unknown }).type === "doc"
  );
}

function parseDocumentContent(value: unknown): TiptapJsonDocument | string | null {
  if (!value) return null;
  if (isTiptapDocument(value)) return value;

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;

    try {
      const parsed = JSON.parse(trimmed) as unknown;
      return isTiptapDocument(parsed) ? parsed : trimmed;
    } catch {
      return trimmed;
    }
  }

  return null;
}

const EditorHeaderBar = ({
  title,
  onTitleChange,
  onShareClick,
  onAIClick,
  onCommentsClick,
  documentId,
  liveDocument,
  authUser,
  saveStatus = "idle",
  lastSaved = null,
  hasUnsavedChanges = false,
}: {
  title: string;
  onTitleChange?: (newTitle: string) => void;
  onShareClick?: () => void;
  onAIClick?: () => void;
  onCommentsClick?: () => void;
  documentId?: string;
  liveDocument?: import("@shared-types").Document | null;
  authUser?: AuthState["user"];
  saveStatus?: "idle" | "saving" | "saved" | "error";
  lastSaved?: Date | null;
  hasUnsavedChanges?: boolean;
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [localTitle, setLocalTitle] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLocalTitle(title);
  }, [title]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    const trimmed = localTitle.trim();
    if (trimmed && trimmed !== title) {
      onTitleChange?.(trimmed);
    } else {
      setLocalTitle(title);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      setLocalTitle(title);
      setIsEditing(false);
    }
  };

  // Format last saved time
  const formatLastSaved = (date: Date | null) => {
    if (!date) return null;
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="sticky top-0 z-[60] flex h-14 shrink-0 items-center gap-2 border-b bg-sidebar px-3 py-2">
      <SidebarTrigger className="h-8 w-8 shrink-0 rounded-full" />

      <div className="flex min-w-0 flex-1 items-center gap-2">
        {isEditing ? (
          <Input
            ref={inputRef}
            value={localTitle}
            onChange={(e) => setLocalTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleSave}
            className="h-8 max-w-[280px] text-sm font-medium"
            maxLength={100}
          />
        ) : (
          <button
            onClick={() => {
              setLocalTitle(title);
              setIsEditing(true);
            }}
            className="min-w-0 max-w-[320px] truncate rounded-md px-2 py-1 text-left text-sm font-semibold text-foreground/80 transition-colors hover:bg-muted/60 hover:text-foreground"
          >
            {title}
          </button>
        )}
      </div>

      <div className="hidden items-center gap-3 md:flex">
        {hasUnsavedChanges && saveStatus !== "saving" && (
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <div className="w-2 h-2 bg-yellow-500 rounded-full" />
            <span className="text-xs text-yellow-600">Unsaved changes</span>
          </div>
        )}

        {saveStatus === "saving" && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground px-2">
            <div className="w-2.5 h-2.5 border-[1.5px] border-primary border-t-transparent rounded-full animate-spin" />
            <span>Saving…</span>
          </div>
        )}
        {saveStatus === "saved" && lastSaved && (
          <span className="text-xs text-muted-foreground px-2 whitespace-nowrap">
            Saved {formatLastSaved(lastSaved)}
          </span>
        )}
        {saveStatus === "error" && (
          <span className="text-xs text-destructive px-2">Save failed</span>
        )}
        {saveStatus === "idle" && !hasUnsavedChanges && (
          <span className="text-xs text-muted-foreground px-2">Editing</span>
        )}

        {liveDocument && authUser && (
          <RoleBadge document={liveDocument} user={authUser} />
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <BookmarkButton
          documentId={documentId}
          // @ts-expect-error — isStarred not in Document type but stored in Firestore
          isStarred={liveDocument?.isStarred ?? false}
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={onShareClick}
          className="h-8 w-8 p-0"
          title="Share"
        >
          <Share className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={onAIClick}
          className="h-8 w-8 p-0"
          title="AI Assistant"
        >
          <Sparkles className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={onCommentsClick}
          className="h-8 w-8 p-0 relative"
          title="Comments"
        >
          <MessagesSquare className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

const MainToolbarContent = ({
  onHighlighterClick,
  onLinkClick,
  isMobile,
  editor,
}: {
  onHighlighterClick: () => void;
  onLinkClick: () => void;
  isMobile: boolean;
  editor: Editor;
}) => {
  return (
    <>
      <ToolbarGroup>
        <FileMenu />
        <EditMenu />
        <ViewMenu />
        <InsertMenu />
        <ToolsMenu />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <UndoRedoButton action="undo" />
        <UndoRedoButton action="redo" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <HeadingDropdownMenu modal={false} levels={[1, 2, 3, 4]} />
        <ListDropdownMenu
          modal={false}
          types={["bulletList", "orderedList", "taskList"]}
        />
        <BlockquoteButton />
        <CodeBlockButton />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <MarkButton type="bold" />
        <MarkButton type="italic" />
        <MarkButton type="strike" />
        <MarkButton type="code" />
        <MarkButton type="underline" />
        {!isMobile ? (
          <ColorHighlightPopover />
        ) : (
          <ColorHighlightPopoverButton onClick={onHighlighterClick} />
        )}
        {!isMobile ? <LinkPopover /> : <LinkButton onClick={onLinkClick} />}
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <MarkButton type="superscript" />
        <MarkButton type="subscript" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <TextAlignButton align="left" />
        <TextAlignButton align="center" />
        <TextAlignButton align="right" />
        <TextAlignButton align="justify" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <ImageUploadButton text="Add" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <PageSizeSelect editor={editor} />
        <PageSetup />
        <HeaderFooterDialog editor={editor} />
      </ToolbarGroup>

      <Spacer />
    </>
  );
};

const MobileToolbarContent = ({
  type,
  onBack,
}: {
  type: "highlighter" | "link";
  onBack: () => void;
}) => (
  <>
    <ToolbarGroup>
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeftIcon className="tiptap-button-icon" />
        {type === "highlighter" ? (
          <HighlighterIcon className="tiptap-button-icon" />
        ) : (
          <LinkIcon className="tiptap-button-icon" />
        )}
      </Button>
    </ToolbarGroup>

    <ToolbarSeparator />

    {type === "highlighter" ? (
      <ColorHighlightPopoverContent />
    ) : (
      <LinkContent />
    )}
  </>
);

interface SimpleEditorProps {
  title?: string;
  documentId?: string;
  liveDocument?: import("@shared-types").Document | null;
  authUser?: AuthState["user"];
  initialContent?: TiptapJsonDocument | string;
  previewMode?: boolean;
  editable?: boolean;
  onTitleChange?: (newTitle: string) => void;
  onShareClick?: () => void;
  onAIClick?: () => void;
  onCommentsClick?: () => void;
}

export function SimpleEditor({
  title = "Untitled Document",
  documentId,
  liveDocument,
  authUser,
  initialContent,
  previewMode = false,
  editable = true,
  onTitleChange,
  onShareClick,
  onAIClick,
  onCommentsClick,
}: SimpleEditorProps) {
  const isMobile = useIsBreakpoint();
  const { height } = useWindowSize();
  const paginationConfig = usePaginationConfig();
  const [mobileView, setMobileView] = useState<"main" | "highlighter" | "link">(
    "main",
  );
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const editorContent = useMemo(() => {
    return (
      parseDocumentContent(initialContent) ??
      parseDocumentContent(liveDocument?.pages?.[0]?.content) ??
      (documentId ? EMPTY_DOCUMENT : (content as TiptapJsonDocument))
    );
  }, [documentId, initialContent, liveDocument?.pages]);

  const handleAIClick = () => onAIClick?.();
  const handleCommentsClick = () =>
    onCommentsClick ? onCommentsClick() : setIsCommentsOpen((o) => !o);

  // Autosave: debounced Firestore write on content change
  const saveContent = debounce(async (content: object) => {
    if (!documentId || previewMode) return;
    setSaveStatus("saving");
    const currentPage = liveDocument?.pages?.[0];
    const ok = await updateDocument(documentId, {
      pages: [
        {
          id: currentPage?.id ?? "1",
          format: "tiptap-json",
          pageNumber: currentPage?.pageNumber ?? 1,
          content,
        },
      ],
      wordCount: editor?.storage.characterCount?.words?.() ?? 0,
    });
    setSaveStatus(ok ? "saved" : "error");
    setLastSaved(ok ? new Date() : null);
    setHasUnsavedChanges(false);
  }, 2000);

  const editor = useEditor({
    immediatelyRender: false,
    editorProps: {
      attributes: {
        autocomplete: "off",
        autocorrect: "off",
        autocapitalize: "off",
        "aria-label": "Main content area, start typing to enter text.",
        class: "simple-editor",
      },
    },
    extensions: [
      ...createTemplateTiptapExtensions(),
      Placeholder.configure({
        placeholder: "Start typing…",
        includeChildren: true,
      }),
      CharacterCount,
      PaginationPlus.configure({
        enabled: true,
        pageHeight: paginationConfig.pageHeight,
        pageWidth: paginationConfig.pageWidth,
        marginTop: paginationConfig.marginTop,
        marginBottom: paginationConfig.marginBottom,
        marginLeft: paginationConfig.marginLeft,
        marginRight: paginationConfig.marginRight,
        pageGap: 50,
        contentMarginTop: 10,
        contentMarginBottom: 10,
        pageBreakBackground: "transparent", // "#d4d4d4"
        pageGapBorderColor: "#e5e5e5",
        headerRight: "Page {page}",
        headerLeft: "",
        footerRight: "",
        footerLeft: "",
      }),
      ImageUploadNode.configure({
        accept: "image/*",
        maxSize: MAX_FILE_SIZE,
        limit: 3,
        upload: handleImageUpload,
        onError: (error) => console.error("Upload failed:", error),
      }),
    ],
    editable: previewMode ? false : editable,
    content: editorContent,
    onUpdate: ({ editor }) => {
      if (previewMode) return;
      setHasUnsavedChanges(true);
      saveContent(editor.getJSON());
    },
  });

  // Ctrl+S: immediate save
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        if (editor && documentId && !previewMode) {
          setSaveStatus("saving");
          const currentPage = liveDocument?.pages?.[0];
          updateDocument(documentId, {
            pages: [
              {
                id: currentPage?.id ?? "1",
                format: "tiptap-json",
                pageNumber: currentPage?.pageNumber ?? 1,
                content: editor.getJSON(),
              },
            ],
            wordCount: editor.storage.characterCount?.words?.() ?? 0,
          }).then((ok) => {
            setSaveStatus(ok ? "saved" : "error");
            setLastSaved(ok ? new Date() : null);
            setHasUnsavedChanges(false);
          });
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [editor, documentId, liveDocument?.pages, previewMode]);

  const rect = useCursorVisibility({
    editor: editor ?? undefined,
    overlayHeight: toolbarRef.current?.getBoundingClientRect().height ?? 0,
  });

  // Always enforce light theme in the editor
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);

  useEffect(() => {
    if (!isMobile && mobileView !== "main") {
      setMobileView("main");
    }
  }, [isMobile, mobileView]);

  if (!editor) return null;

  return (
    <div
      className="simple-editor-wrapper"
      style={{ "--editor-header-height": "3.5rem" } as React.CSSProperties}
    >
      <EditorHeaderBar
        title={title}
        onTitleChange={onTitleChange}
        onShareClick={onShareClick}
        onAIClick={handleAIClick}
        onCommentsClick={handleCommentsClick}
        documentId={documentId}
        liveDocument={liveDocument}
        authUser={authUser}
        saveStatus={saveStatus}
        lastSaved={lastSaved}
        hasUnsavedChanges={hasUnsavedChanges}
      />

      <Tiptap editor={editor}>
        <Toolbar
          ref={toolbarRef}
          style={{
            ...(isMobile
              ? {
                  bottom: `calc(100% - ${height - rect.y}px)`,
                }
              : {
                  top: "var(--editor-header-height)",
                }),
          }}
          className="z-[50]"
        >
          {mobileView === "main" ? (
            <MainToolbarContent
              onHighlighterClick={() => setMobileView("highlighter")}
              onLinkClick={() => setMobileView("link")}
              isMobile={isMobile}
              editor={editor}
            />
          ) : (
            <MobileToolbarContent
              type={mobileView === "highlighter" ? "highlighter" : "link"}
              onBack={() => setMobileView("main")}
            />
          )}
        </Toolbar>

        {/* Page content — scrollable gray canvas with centered white page */}
        <div className="tiptap-page-wrapper bg-muted/30 px-6 py-6">
          <div
            className="tiptap-page bg-white shadow-lg"
            style={{ width: paginationConfig.pageWidth }}
          >
            <Tiptap.Content className="simple-editor-content" />
          </div>
        </div>

        {/* Status bar */}
        <SimpleEditorStatusBar editor={editor} />
      </Tiptap>

      {/* Side panels */}
      <EditorAIChatPanel />
      <AIFab />
      {documentId && (
        <SimpleEditorCommentsPanel
          documentId={documentId}
          isOpen={isCommentsOpen}
          onClose={() => setIsCommentsOpen(false)}
        />
      )}
    </div>
  );
}

// ── Status Bar ────────────────────────────────────────────────────────────────
function SimpleEditorStatusBar({ editor }: { editor: Editor }) {
  const { wordCount, characterCount } = useEditorState({
    editor,
    selector: ({ editor }) => {
      const storage = editor.storage.characterCount;
      return {
        wordCount: storage?.words() ?? 0,
        characterCount: storage?.characters() ?? 0,
      };
    },
  });

  const paginationState = useEditorState({
    editor,
    selector: ({ editor }) => {
      const storage = editor.storage.paginationPlus;
      return {
        totalPages: storage?.totalPages ?? 1,
      };
    },
  });

  return (
    <div className="flex items-center justify-between px-4 py-2 text-xs text-muted-foreground border-t bg-muted/10">
      <div className="flex items-center gap-4">
        <span>Words: {wordCount}</span>
        <span>Characters: {characterCount}</span>
      </div>
      <div className="flex items-center gap-2">
        <span>Pages: {paginationState.totalPages}</span>
      </div>
    </div>
  );
}

// ── Comments Panel ─────────────────────────────────────────────────────────────
function SimpleEditorCommentsPanel({
  documentId,
  isOpen,
  onClose,
}: {
  documentId: string;
  isOpen: boolean;
  onClose: () => void;
}) {
  const handleClose = onClose;

  const handleCommentClick = (commentId: string) => {
    console.log("Comment clicked:", commentId);
  };

  const handleResolve = (commentId: string) => {
    console.log("Resolve comment:", commentId);
  };

  const handleDelete = (commentId: string) => {
    console.log("Delete comment:", commentId);
  };

  const handleEdit = (commentId: string, content: string) => {
    console.log("Edit comment:", commentId, content);
  };

  const handleReply = (commentId: string, content: string) => {
    console.log("Reply to comment:", commentId, content);
  };

  const comments: any[] = []; // Will be populated from $collections store

  return (
    <CommentsSidebar
      comments={comments}
      isOpen={isOpen}
      onClose={handleClose}
      onCommentClick={handleCommentClick}
      onResolve={handleResolve}
      onDelete={handleDelete}
      onEdit={handleEdit}
      onReply={handleReply}
      currentUserId=""
      activeCommentId={null}
    />
  );
}

// ── Role Badge ─────────────────────────────────────────────────────────────────
function RoleBadge({
  document,
  user,
}: {
  document: import("@shared-types").Document;
  user: NonNullable<AuthState["user"]>;
}) {
  const { accessLevel } = useDocumentPermissions(document);

  const colors: Record<string, string> = {
    owner: "text-purple-300 border-purple-500/50",
    editor: "text-blue-300 border-blue-500/50",
    viewer: "text-gray-300 border-gray-500/50",
    signer: "text-pink-300 border-pink-500/50",
  };
  const dotColor: Record<string, string> = {
    owner: "bg-purple-400",
    editor: "bg-blue-400",
    viewer: "bg-gray-400",
    signer: "bg-pink-400",
  };

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium border cursor-help bg-transparent h-8",
        colors[accessLevel ?? "viewer"],
      )}
      title={`You are viewing as ${accessLevel}`}
    >
      <div
        className={cn("w-1.5 h-1.5 rounded-full", dotColor[accessLevel ?? "viewer"])}
      />
      {accessLevel}
    </div>
  );
}

// ── Bookmark Toggle ─────────────────────────────────────────────────────────────
function BookmarkButton({
  documentId,
  isStarred,
}: {
  documentId?: string;
  isStarred: boolean;
}) {
  const handleClick = async () => {
    if (!documentId) return;
    // @ts-expect-error — isStarred not in Document type but stored in Firestore
    const success = await updateDocument(documentId, { isStarred: !isStarred });
    if (!success) showToast.error("Failed to update bookmark");
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleClick}
      className="h-8 w-8 p-0"
      title="Bookmark"
    >
      <Star
        className={cn(
          "w-4 h-4",
          isStarred
            ? "fill-yellow-400 text-yellow-500"
            : "text-muted-foreground",
        )}
      />
    </Button>
  );
}
