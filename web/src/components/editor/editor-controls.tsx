'use client';
import { useStore } from '@nanostores/react';
import { Button } from "@/components/ui/button";
import {
  editorFormatState,
  editorUIState,
  editorActions,
  canUndo,
  canRedo
} from '@/state/editor';
import {
  Bold,
  Italic,
  Strikethrough,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Quote,
  Undo,
  Redo,
  Code,
  Table as TableIcon,
  Trash2,
  Heading1,
  Heading2,
} from "lucide-react";

export function EditorControls() {
  const formatState = useStore(editorFormatState);
  const uiState = useStore(editorUIState);
  const canUndoAction = useStore(canUndo);
  const canRedoAction = useStore(canRedo);

  return (
    <div className="sticky top-0 z-[10] border border-t-none backdrop-blur-md">
      <div className="max-w-2xl mx-auto px-4 flex flex-wrap gap-1">
        {/* Undo/Redo Group */}
        <div className="flex flex-wrap gap-0.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={editorActions.undo}
            disabled={!canUndoAction}
            aria-label="Undo"
          >
            <Undo className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={editorActions.redo}
            disabled={!canRedoAction}
            aria-label="Redo"
          >
            <Redo className="h-4 w-4" />
          </Button>
        </div>

        <div className="border-l mx-1" />

        {/* Heading Group */}
        <div className="flex flex-wrap gap-0.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={editorActions.toggleHeading1}
            className={formatState.isHeading1 ? "bg-muted" : ""}
            aria-label="Heading 1"
          >
            <Heading1 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={editorActions.toggleHeading2}
            className={formatState.isHeading2 ? "bg-muted" : ""}
            aria-label="Heading 2"
          >
            <Heading2 className="h-4 w-4" />
          </Button>
        </div>

        <div className="border-l mx-1" />

        {/* Text Formatting Group */}
        <div className="flex flex-wrap gap-0.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={editorActions.toggleBold}
            className={formatState.isBold ? "bg-muted" : ""}
            aria-label="Bold"
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={editorActions.toggleItalic}
            className={formatState.isItalic ? "bg-muted" : ""}
            aria-label="Italic"
          >
            <Italic className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={editorActions.toggleUnderline}
            className={formatState.isUnderline ? "bg-muted" : ""}
            aria-label="Underline"
          >
            <UnderlineIcon className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={editorActions.toggleStrikethrough}
            className={formatState.isStrikethrough ? "bg-muted" : ""}
            aria-label="Strikethrough"
          >
            <Strikethrough className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={editorActions.toggleCode}
            className={formatState.isCode ? "bg-muted" : ""}
            aria-label="Code"
          >
            <Code className="h-4 w-4" />
          </Button>
        </div>

        <div className="border-l mx-1" />

        {/* Lists Group */}
        <div className="flex flex-wrap gap-0.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={editorActions.toggleBulletList}
            className={formatState.isBulletList ? "bg-muted" : ""}
            aria-label="Bullet list"
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={editorActions.toggleOrderedList}
            className={formatState.isOrderedList ? "bg-muted" : ""}
            aria-label="Numbered list"
          >
            <ListOrdered className="h-4 w-4" />
          </Button>
        </div>

        <div className="border-l mx-1" />

        {/* Quote Group */}
        <Button
          variant="ghost"
          size="sm"
          onClick={editorActions.toggleBlockquote}
          className={formatState.isBlockquote ? "bg-muted" : ""}
          aria-label="Blockquote"
        >
          <Quote className="h-4 w-4" />
        </Button>

        <div className="border-l mx-1" />

        {/* Table Group */}
        <Button
          variant="ghost"
          size="sm"
          onClick={editorActions.insertTable}
          className={formatState.isTable ? "bg-muted" : ""}
          aria-label="Insert table"
        >
          <TableIcon className="h-4 w-4" />
        </Button>

        {/* Table Controls - Only show when inside a table */}
        {uiState.showTableControls && (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={editorActions.addColumnBefore}
              className="text-xs"
              aria-label="Add column before"
            >
              ←Col
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={editorActions.addColumnAfter}
              className="text-xs"
              aria-label="Add column after"
            >
              Col→
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={editorActions.addRowBefore}
              className="text-xs"
              aria-label="Add row above"
            >
              ↑Row
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={editorActions.addRowAfter}
              className="text-xs"
              aria-label="Add row below"
            >
              Row↓
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={editorActions.deleteTable}
              className="text-destructive"
              aria-label="Delete table"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

interface EditorStatusBarProps {
  className?: string;
}

export function EditorStatusBar({ className }: EditorStatusBarProps) {
  const uiState = useStore(editorUIState);

  return (
    <div className={`flex items-center justify-between px-4 py-2 text-xs text-muted-foreground border-t bg-muted/10 ${className || ''}`}>
      <div className="flex items-center gap-4">
        <span>Words: {uiState.wordCount}</span>
        <span>Characters: {uiState.characterCount}</span>
      </div>
      <div className="flex items-center gap-2">
        <span>Page {uiState.currentPage} of {uiState.totalPages}</span>
      </div>
    </div>
  );
}