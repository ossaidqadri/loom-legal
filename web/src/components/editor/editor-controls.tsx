import { useStore } from "@nanostores/react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Copy,
  Download,
  Italic,
  List,
  MessageSquare,
  PenTool,
  Redo,
  Save,
  ShipWheel,
  Star,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo,
} from "lucide-react";
import { computed } from "nanostores";
import React from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { showToast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import {
  canRedo,
  canUndo,
  editorActions,
  editorFormatState,
  editorInstance,
  editorUIState,
} from "@/state/editor";
import { FileMenu, EditMenu, ViewMenu, FormatMenu, InsertMenu, ToolsMenu } from "./file-menu";
import { FontSelector } from "./font-selector";
import { FontSizeSelector } from "./font-size-selector";
import { ListControls } from "./list-controls";
import { TableControls } from "./table-controls";
import { TypographySelector } from "./typography-selector";

export function EditorControls({
  canEdit = true,
  isStarred = false,
  forceSave,
  saveStatus = "idle",
}: {
  canEdit?: boolean;
  isStarred?: boolean;
  forceSave?: () => Promise<void>;
  saveStatus?: "idle" | "saving" | "saved" | "error";
}) {
  const formatState = useStore(editorFormatState);
  const canUndoAction = useStore(canUndo);
  const canRedoAction = useStore(canRedo);
  const [isSaving, setIsSaving] = React.useState(false);

  const handleSave = React.useCallback(async () => {
    if (!forceSave || isSaving) return;
    setIsSaving(true);
    try {
      await forceSave();
    } finally {
      setIsSaving(false);
    }
  }, [forceSave, isSaving]);

  return (
    <ScrollArea className="w-full toolbar-scroll">
      <div className="flex items-center px-4 md:pl-4 justify-start gap-1 w-full">
        {/* Menu Bar */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <FileMenu />
          <EditMenu />
          <ViewMenu />
          {/* <FormatMenu /> */}
          <InsertMenu />
          <ToolsMenu />
        </div>

        <div className="w-full items-center justify-start ml-8 flex gap-x-2">
          {/* Undo/Redo */}
          {/* <div className="flex items-center gap-0.5 flex-shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={editorActions.undo}
              disabled={!canUndoAction}
              aria-label="Undo"
              className="h-5 w-5 sm:h-6 sm:w-6 p-0 transition-all hover:bg-muted disabled:opacity-50"
              title="Undo (Ctrl+Z)"
            >
              <Undo className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={editorActions.redo}
              disabled={!canRedoAction}
              aria-label="Redo"
              className="h-5 w-5 sm:h-6 sm:w-6 p-0 transition-all hover:bg-muted disabled:opacity-50"
              title="Redo (Ctrl+Y)"
            >
              <Redo className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
          </div> */}
          {/* <Button
            variant="ghost"
            size="sm"
            onClick={handleSave}
            disabled={!forceSave || isSaving}
            aria-label="Save document"
            className={cn(
              "h-8 w-8 p-0 transition-all bg-slate-400/20 hover:bg-slate-400/30 disabled:opacity-50",
              saveStatus === "saved" && "text-white",
              saveStatus === "error" &&
              "bg-red-500/20 hover:bg-red-500/30 text-red-600",
              isSaving && "animate-spin",
            )}
            style={
              saveStatus === "saved"
                ? ({
                  backgroundColor: "var(--lexa-primary)",
                } as React.CSSProperties)
                : {}
            }
            title={
              saveStatus === "saving" ? "Saving..." : "Save document (Ctrl+S)"
            }
          >
            <Save className="h-4 w-4" />
          </Button> */}

          {/* <div className="w-px h-4 sm:h-5 bg-border mx-1 sm:mx-2 flex-shrink-0" /> */}

          {/* Typography & Font Controls */}
          <div className="flex items-center gap-1">
            <TypographySelector disabled={!canEdit} />
            <FontSelector disabled={!canEdit} />
            <FontSizeSelector disabled={!canEdit} />
          </div>

          <div className="w-px h-5 bg-border mx-2" />

          {/* Text Formatting */}
          <div className="flex items-center gap-1">
            <Button
              variant={formatState.isBold ? "default" : "ghost"}
              size="sm"
              onClick={editorActions.toggleBold}
              className={cn(
                "h-8 w-8 p-0 transition-all",
                formatState.isBold
                  ? "text-white shadow-[0_0_8px_rgba(29,99,96,0.5)]"
                  : "bg-slate-400/20 hover:bg-slate-400/30",
              )}
              style={
                formatState.isBold
                  ? ({
                    backgroundColor: "var(--lexa-primary)",
                  } as React.CSSProperties)
                  : {}
              }
              aria-label="Bold"
              disabled={!canEdit}
              title="Bold (Ctrl+B)"
            >
              <Bold className="h-4 w-4" />
            </Button>
            <Button
              variant={formatState.isItalic ? "default" : "ghost"}
              size="sm"
              onClick={editorActions.toggleItalic}
              className={cn(
                "h-8 w-8 p-0 transition-all",
                formatState.isItalic
                  ? "text-white shadow-[0_0_8px_rgba(29,99,96,0.5)]"
                  : "bg-slate-400/20 hover:bg-slate-400/30",
              )}
              style={
                formatState.isItalic
                  ? ({
                    backgroundColor: "var(--lexa-primary)",
                  } as React.CSSProperties)
                  : {}
              }
              aria-label="Italic"
              disabled={!canEdit}
              title="Italic (Ctrl+I)"
            >
              <Italic className="h-4 w-4" />
            </Button>
            <Button
              variant={formatState.isUnderline ? "default" : "ghost"}
              size="sm"
              onClick={editorActions.toggleUnderline}
              className={cn(
                "h-8 w-8 p-0 transition-all",
                formatState.isUnderline
                  ? "text-white shadow-[0_0_8px_rgba(29,99,96,0.5)]"
                  : "bg-slate-400/20 hover:bg-slate-400/30",
              )}
              style={
                formatState.isUnderline
                  ? ({
                    backgroundColor: "var(--lexa-primary)",
                  } as React.CSSProperties)
                  : {}
              }
              aria-label="Underline"
              disabled={!canEdit}
              title="Underline (Ctrl+U)"
            >
              <UnderlineIcon className="h-4 w-4" />
            </Button>
            <Button
              variant={formatState.isStrikethrough ? "default" : "ghost"}
              size="sm"
              onClick={editorActions.toggleStrikethrough}
              className={cn(
                "h-8 w-8 p-0 transition-all",
                formatState.isStrikethrough
                  ? "text-white shadow-[0_0_8px_rgba(29,99,96,0.5)]"
                  : "bg-slate-400/20 hover:bg-slate-400/30",
              )}
              style={
                formatState.isStrikethrough
                  ? ({
                    backgroundColor: "var(--lexa-primary)",
                  } as React.CSSProperties)
                  : {}
              }
              aria-label="Strikethrough"
              disabled={!canEdit}
              title="Strikethrough"
            >
              <Strikethrough className="h-4 w-4" />
            </Button>
          </div>

          <div className="w-px h-5 bg-border mx-2" />

          {/* List Controls */}
          <ListControls disabled={!canEdit} />

          <div className="w-px h-5 bg-border mx-2" />

          {/* Text Alignment */}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => editorActions.setTextAlign("left")}
              className="h-8 w-8 p-0 transition-all bg-slate-400/20 hover:bg-slate-400/30"
              aria-label="Align Left"
              disabled={!canEdit}
              title="Align Left (Ctrl+Shift+L)"
            >
              <AlignLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => editorActions.setTextAlign("center")}
              className="h-8 w-8 p-0 transition-all bg-slate-400/20 hover:bg-slate-400/30"
              aria-label="Align Center"
              disabled={!canEdit}
              title="Align Center (Ctrl+Shift+C)"
            >
              <AlignCenter className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => editorActions.setTextAlign("right")}
              className="h-8 w-8 p-0 transition-all bg-slate-400/20 hover:bg-slate-400/30"
              aria-label="Align Right"
              disabled={!canEdit}
              title="Align Right (Ctrl+Shift+R)"
            >
              <AlignRight className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => editorActions.setTextAlign("justify")}
              className="h-8 w-8 p-0 transition-all bg-slate-400/20 hover:bg-slate-400/30"
              aria-label="Justify"
              disabled={!canEdit}
              title="Justify (Ctrl+Shift+J)"
            >
              <AlignJustify className="h-4 w-4" />
            </Button>
          </div>

          <div className="w-px h-5 bg-border mx-2" />

          {/* Table Controls */}
          <div className="flex items-center gap-1">
            <TableControls disabled={!canEdit} />
          </div>

          <div className="w-px h-5 bg-border mx-2" />

          {/* Document Actions */}
          <div className="flex items-center gap-1">
            {/* <Button
              variant="ghost"
              size="sm"
              onClick={editorActions.insertTableOfContents}
              className="h-8 w-8 p-0 transition-all bg-slate-400/20 hover:bg-slate-400/30"
              aria-label="Insert Table of Contents"
              title="Insert Table of Contents"
              disabled={!canEdit}
            >
              <List className="h-4 w-4" />
            </Button> */}

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                editorActions.setCommentsSidebarOpen(
                  !editorUIState.get().isCommentsSidebarOpen,
                );
              }}
              className="h-8 w-8 p-0 md:hidden transition-all bg-slate-400/20 hover:bg-slate-400/30"
              aria-label="Open comments"
              title="Comments"
            >
              <MessageSquare className="h-4 w-4" />
            </Button>

            {/* Signature Sidebar Toggle Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                editorActions.setSignatureSidebarOpen(
                  !editorUIState.get().isSignatureSidebarOpen,
                );
              }}
              className="h-8 w-8 p-0 transition-all bg-slate-400/20 hover:bg-slate-400/30"
              aria-label="Open signature zones panel"
              title="Manage signature zones"
            >
              <PenTool className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                // Trigger download via custom event
                window.dispatchEvent(new CustomEvent("document-print-requested"));
              }}
              className="h-8 w-8 p-0 transition-all bg-slate-400/20 hover:bg-slate-400/30"
              aria-label="Download document"
              title="Download document"
            >
              <Download className="h-4 w-4" />
            </Button>
            {/* <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                // Trigger copy via custom event
                window.dispatchEvent(new CustomEvent("document-copy-requested"));
              }}
              className="h-8 w-8 p-0 transition-all bg-slate-400/20 hover:bg-slate-400/30"
              aria-label="Make a copy"
              title="Make a copy"
              disabled={!canEdit}
            >
              <Copy className="h-4 w-4" />
            </Button> */}
            {/* <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              // Trigger star event via custom event
              window.dispatchEvent(new CustomEvent("document-star-requested"));
            }}
            className="h-8 w-8 p-0"
            aria-label={isStarred ? "Remove from starred" : "Add to starred"}
          >
            <Star color={isStarred ? "var(--color-yellow-500)" : undefined}
              className={`h-4 w-4`}
            />
          </Button> */}
          </div>
        </div>
      </div>
      <ScrollBar orientation="horizontal" className="opacity-100" />
    </ScrollArea>
  );
}

interface EditorStatusBarProps {
  className?: string;
}

export function EditorStatusBar({ className }: EditorStatusBarProps) {
  const wordCount = useStore(
    computed(editorUIState, (state) => state.wordCount),
  );
  const characterCount = useStore(
    computed(editorUIState, (state) => state.characterCount),
  );
  const totalPages = useStore(
    computed(editorUIState, (state) => state.totalPages),
  );
  const aiProcessing = useStore(
    computed(editorUIState, (state) => state.aiProcessing),
  );

  const getProcessingLabel = (type: string) => {
    switch (type) {
      case "analyzing":
        return "Analyzing contract...";
      case "explaining":
        return "Explaining...";
      case "summarizing":
        return "Summarizing...";
      default:
        return "";
    }
  };

  return (
    <div
      className={`absolute bottom-0 w-full mt-auto flex items-center justify-between px-4 py-2 text-xs text-muted-foreground border-t- bg-muted/10 ${className || ""}`}
    >
      <div className="flex items-center gap-4">
        <span>Words: {wordCount}</span>
        <span>Characters: {characterCount}</span>
        {aiProcessing && (
          <div className="flex items-center gap-2 text-blue-600">
            <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span>{getProcessingLabel(aiProcessing)}</span>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <span>Pages: {totalPages ?? 1}</span>
      </div>
    </div>
  );
}
