import React from 'react';
import { useStore } from '@nanostores/react';
import { Button } from "@/components/ui/button";
import aiButtonBackground from "@/assets/ai-button-bg.png"
import {
  editorFormatState,
  editorUIState,
  editorActions,
  canUndo,
  canRedo,
  editorInstance
} from '@/state/editor';
import {
  Bold,
  Italic,
  Strikethrough,
  Underline as UnderlineIcon,
  Quote,
  Undo,
  Redo,
  Code,
  MoreHorizontal,
  FileText,
  ShipWheel,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TypographySelector } from './typography-selector';
import { FontSelector } from './font-selector';
import { FontSizeSelector } from './font-size-selector';
import { TableControls } from './table-controls';
import { ListControls } from './list-controls';
import { PageSetupEnhanced as PageSetup } from './page-setup-enhanced';
import { PrintButton } from './print-button';
import { computed } from 'nanostores';
import { showToast } from '@/lib/toast';

const SummarizeButton = () => {
  const [isLoading, setIsLoading] = React.useState(false);
  const [pendingSummary, setPendingSummary] = React.useState<string | null>(null);
  const [showSuccess, setShowSuccess] = React.useState(false);

  return (
    <Button
      variant={"ghost"}
      size="sm"
      disabled={isLoading}
      onClick={async () => {
        try {
          const editor = editorInstance.get();
          if (!editor) return;

          // If we have a pending summary, place it at cursor
          if (pendingSummary) {
            // Insert plain text first
            const startPos = editor.state.selection.from;
            editor.chain().focus().insertContent(pendingSummary).run();
            const endPos = startPos + pendingSummary.length;

            setTimeout(() => {
              // Select the newly inserted text
              editor.chain().focus().setTextSelection({ from: startPos, to: endPos }).run();
            }, 200);

            // Trigger success animation
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 300);

            setPendingSummary(null);
            return;
          }

          // Otherwise, start summarization process
          const selectedText = editorUIState.get().selectedText;

          if (!selectedText.trim()) {
            return; // No text selected
          }

          // Show loading indicator
          setIsLoading(true);

          const response = await fetch('https://lexa-ai-983624625569.europe-west1.run.app/summarize', {
            method: 'POST',
            headers: {
              'accept': 'application/json',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              text: selectedText,
              summary_type: "general"
            })
          });

          if (!response.ok) {
            const errorMessage = response.status === 404
              ? 'Summary service not available'
              : response.status === 500
              ? 'Server error occurred'
              : response.status === 429
              ? 'Too many requests, please try again later'
              : `Request failed (${response.status})`;

            throw new Error(errorMessage);
          }

          const data: {
            "original_text_length": number,
            "summary": string,
            "summary_length": number,
            "summary_type": "general"
          } = await response.json();

          if (!data.summary || !data.summary.trim()) {
            throw new Error('Empty summary received from server');
          }

          // Store summary for placement
          setPendingSummary(data.summary);

          // Clear selection and selected text
          // editor.chain().focus().setTextSele ction(editor.state.selection.to).run();
          editorActions.setSelectedText('');

          // Trigger success animation
          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 300);

        } catch (error) {
          console.error('Error summarizing text:', error);

          // Show user-friendly error message
          const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
          showToast.error('Failed to generate summary', errorMessage);
        } finally {
          setIsLoading(false);
        }
      }}
      className={`cursor-pointer overflow-hidden duration-150 transition-all flex ${isLoading ? 'opacity-50' : ''} ${pendingSummary ? 'summary-ready' : ''} ${showSuccess ? 'summary-success text-white' : ''}`}
      style={{
        background: pendingSummary ? `url(${aiButtonBackground.src})` : undefined,
      }}
      aria-label="Lexa AI"
    >
      <ShipWheel className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
      <span>
        {isLoading ? 'Summarizing...' :
         pendingSummary ? 'Place Summary' :
         'Summarize'}
      </span>
    </Button>
  );
};
export function EditorControls() {
  const formatState = useStore(computed(editorFormatState, state => state));
  // const canUndoAction = useStore(canUndo);
  // const canRedoAction = useStore(canRedo);

  return (
    <div className="flex justify-center items-center bg-background/10 backdrop-blur-sm shadow-sm">
      <div className="w-auto  mx-auto px-2 sm:px-4 py-1 sm:py-2">
        <div className="flex items-center gap-x-0.5 sm:gap-x-1 overflow-x-auto scrollbar-none min-w-0">
          {/* Undo/Redo */}
          {/* <div className="flex items-center gap-0.5 flex-shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={editorActions.undo}
              disabled={!canUndoAction}
              aria-label="Undo"
              className="h-5 w-5 sm:h-6 sm:w-6 p-0 transition-all hover:bg-muted disabled:opacity-50"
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
            >
              <Redo className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
          </div> */}

          {/* <div className="w-px h-4 sm:h-5 bg-border mx-1 sm:mx-2 flex-shrink-0" /> */}

          {/* Typography & Font Controls */}
          <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
            <TypographySelector />
            <div className="hidden sm:block">
              <FontSelector />
            </div>
            <FontSizeSelector />
          </div>

          <div className="w-px h-4 sm:h-5 bg-border mx-1 sm:mx-2 flex-shrink-0" />

          {/* Text Formatting */}
          <div className="flex items-center gap-0.5 flex-shrink-0">
            <Button
              variant={formatState.isBold ? "default" : "ghost"}
              size="sm"
              onClick={editorActions.toggleBold}
              className={`h-8 w-8 p-0 transition-all duration-200 ease-in-out hover:scale-105 active:scale-95 ${formatState.isBold
                ? "bg-primary text-primary-foreground shadow-sm scale-105"
                : "hover:bg-muted"
                }`}
              aria-label="Bold"
            >
              <Bold className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-200" />
            </Button>
            <Button
              variant={formatState.isItalic ? "default" : "ghost"}
              size="sm"
              onClick={editorActions.toggleItalic}
              className={`h-8 w-8 p-0 transition-all duration-200 ease-in-out hover:scale-105 active:scale-95 ${formatState.isItalic
                ? "bg-primary text-primary-foreground shadow-sm scale-105"
                : "hover:bg-muted"
                }`}
              aria-label="Italic"
            >
              <Italic className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-200" />
            </Button>
            <Button
              variant={formatState.isUnderline ? "default" : "ghost"}
              size="sm"
              onClick={editorActions.toggleUnderline}
              className={`h-8 w-8 p-0 transition-all duration-200 ease-in-out hover:scale-105 active:scale-95 ${formatState.isUnderline
                ? "bg-primary text-primary-foreground shadow-sm scale-105"
                : "hover:bg-muted"
                }`}
              aria-label="Underline"
            >
              <UnderlineIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-200" />
            </Button>
            <div className="hidden sm:block">
              <Button
                variant={formatState.isStrikethrough ? "default" : "ghost"}
                size="sm"
                onClick={editorActions.toggleStrikethrough}
                className={`h-8 w-8 p-0 transition-all duration-200 ease-in-out hover:scale-105 active:scale-95 ${formatState.isStrikethrough
                  ? "bg-primary text-primary-foreground shadow-sm scale-105"
                  : "hover:bg-muted"
                  }`}
                aria-label="Strikethrough"
              >
                <Strikethrough className="h-4 w-4 transition-transform duration-200" />
              </Button>
            </div>
          </div>

          <div className="w-px h-4 sm:h-5 bg-border mx-1 sm:mx-2 flex-shrink-0" />

          {/* List Controls */}
          <ListControls />

          <div className="w-px h-4 sm:h-5 bg-border mx-1 sm:mx-2 flex-shrink-0 hidden sm:block" />

          {/* Quote & Code - Hidden on mobile */}
          <div className="hidden sm:flex items-center gap-0.5">
            <Button
              variant={formatState.isBlockquote ? "default" : "ghost"}
              size="sm"
              onClick={editorActions.toggleBlockquote}
              className={`h-8 w-8 p-0 transition-all duration-200 ease-in-out hover:scale-105 active:scale-95 ${formatState.isBlockquote
                ? "bg-primary text-primary-foreground shadow-sm scale-105"
                : "hover:bg-muted"
                }`}
              aria-label="Blockquote"
            >
              <Quote className="h-4 w-4 transition-transform duration-200" />
            </Button>
            <Button
              variant={formatState.isCode ? "default" : "ghost"}
              size="sm"
              onClick={editorActions.toggleCode}
              className={`h-8 w-8 p-0 transition-all duration-200 ease-in-out hover:scale-105 active:scale-95 ${formatState.isCode
                ? "bg-primary text-primary-foreground shadow-sm scale-105"
                : "hover:bg-muted"
                }`}
              aria-label="Code"
            >
              <Code className="h-4 w-4 transition-transform duration-200" />
            </Button>
          </div>

          <div className="w-px h-5 bg-border mx-2 flex-shrink-0 hidden sm:block" />

          {/* Page Setup & Table Controls - Hidden on mobile */}
          <div className="hidden sm:flex items-center gap-0.5">
            <PageSetup />
            <PrintButton />
            <TableControls />
            <div className="w-px h-4 sm:h-5 bg-border mx-1 sm:mx-2 flex-shrink-0 hidden sm:block" />
            <SummarizeButton />
            {/* <Button
              variant={"ghost"}
              size="sm"
              onClick={() => editorActions.setAIBarOpen(true)}
              className={`cursor-pointer hover:text-neutral-100 text-neutral-200 overflow-hidden duration-150 transition-all flex`}
              style={{
                background: `url(${aiButtonBackground.src})`
              }}
              aria-label="Lexa AI"
            >
              <ShipWheel className="h-4 w-4" /><span>Co-Pilot</span>
            </Button> */}
          </div>

          {/* Mobile More Menu */}
          <div className="w-px h-4 bg-border mx-1 flex-shrink-0 sm:hidden" />
          <div className="sm:hidden flex-shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 transition-all duration-200 ease-in-out hover:bg-muted hover:scale-105 active:scale-95"
                  aria-label="More options"
                >
                  <MoreHorizontal className="h-3.5 w-3.5 transition-transform duration-200" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => editorActions.setAIBarOpen(true)}>
                  <ShipWheel className="h-4 w-4 mr-2" />
                  <span className={"font-medium"}>
                    Co-Pilot
                  </span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={editorActions.toggleStrikethrough}>
                  <Strikethrough className="h-4 w-4 mr-2" />
                  <span className={formatState.isStrikethrough ? "font-medium" : ""}>
                    Strikethrough
                  </span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={editorActions.toggleBlockquote}>
                  <Quote className="h-4 w-4 mr-2" />
                  <span className={formatState.isBlockquote ? "font-medium" : ""}>
                    Quote
                  </span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={editorActions.toggleCode}>
                  <Code className="h-4 w-4 mr-2" />
                  <span className={formatState.isCode ? "font-medium" : ""}>
                    Code
                  </span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={editorActions.insertTable}>
                  <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M3 9h18" />
                    <path d="M3 15h18" />
                    <path d="M9 3v18" />
                    <path d="M15 3v18" />
                  </svg>
                  Insert Table
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { }}>
                  <FileText className="h-4 w-4 mr-2" />
                  Page Setup
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div >
  );
}

interface EditorStatusBarProps {
  className?: string;
}

export function EditorStatusBar({ className }: EditorStatusBarProps) {
  const wordCount = useStore(computed(editorUIState, state => state.wordCount));
  const characterCount = useStore(computed(editorUIState, state => state.characterCount));
  const totalPages = useStore(computed(editorUIState, state => state.totalPages));

  return (
    <div className={`absolute bottom-0 w-full mt-auto flex items-center justify-between px-4 py-2 text-xs text-muted-foreground border-t- bg-muted/10 ${className || ''}`}>
      <div className="flex items-center gap-4">
        <span>Words: {wordCount}</span>
        <span>Characters: {characterCount}</span>
        <span>Last Saved: {characterCount}</span>
      </div>
      <div className="flex items-center gap-2">
        <span>Pages: {totalPages ?? 1}</span>
      </div>
    </div>
  );
}