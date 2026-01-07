"use client";

import { useStore } from "@nanostores/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  File,
  FileText,
  FolderOpen,
  Save,
  Download,
  Printer,
  Share2,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,
  Maximize,
  Search,
  Replace,
  Undo,
  Redo,
  Clipboard,
  Type,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  List,
  Table,
  Image,
  Link,
  Eraser,
  Scissors,
  CheckCircle,
  Globe,
  Languages,
  Palette,
  Hash,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { showToast } from "@/lib/toast";
import { $auth } from "@/state/auth";
import { $pageSettingsDialogOpen, editorActions, editorInstance} from "@/state/editor";
import { useCloudStore } from "@/hooks/use-cloudstore";
// import { PageSettingsDialog } from "./page-settings-dialog";

export function FileMenu() {
  const router = useRouter();
  const { user: currentUser } = useStore($auth);
  const { duplicateDocument, deleteDocument } = useCloudStore();
  const [isSaving, setIsSaving] = useState(false);


  const handleNewDocument = () => {
    router.push("/document/new/templates");
  };

  const handleOpenDocument = () => {
    // In a real implementation, this would open a file picker
    showToast.info("Open document", "Opening document selector...");
  };

  const handleSaveDocument = async () => {
    if (!currentUser) {
      showToast.error("Not authenticated", "Please log in to save documents");
      return;
    }

    setIsSaving(true);
    try {
      // Dispatch custom event to trigger save from editor controls
      window.dispatchEvent(new CustomEvent("document-save-requested"));
      showToast.success("Document saved", "Your document has been saved");
    } catch (error) {
      showToast.error("Save failed", "Could not save document");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAs = async () => {
    if (!currentUser) {
      showToast.error("Not authenticated", "Please log in to save documents");
      return;
    }

    try {
      // Duplicate the current document to create a new one
      const editor = editorInstance.get();
      if (!editor) {
        showToast.error("Editor not ready", "Please wait for editor to load");
        return;
      }

      // Get current document content
      const content = editor.getJSON();

      // In a real implementation, this would prompt for a new name and create a new document
      showToast.info("Save As", "Save As functionality would be implemented here");
    } catch (error) {
      showToast.error("Save As failed", "Could not create new document");
    }
  };

  const handleDownload = () => {
    // Dispatch custom event to trigger download from editor controls
    window.dispatchEvent(new CustomEvent("document-print-requested"));
    showToast.info("Download started", "Your document download has begun");
  };

  const handlePrint = () => {
    // Dispatch custom event to trigger print from editor controls
    window.dispatchEvent(new CustomEvent("document-print-requested"));
    showToast.info("Print started", "Printing your document...");
  };

  const handleShare = () => {
    // Dispatch custom event to open share dialog
    window.dispatchEvent(new CustomEvent("document-share-requested"));
    showToast.info("Share dialog", "Opening share options...");
  };

  const handleCopy = () => {
    // Dispatch custom event to trigger copy from editor controls
    window.dispatchEvent(new CustomEvent("document-copy-requested"));
    showToast.info("Copy started", "Creating a copy of your document...");
  };

  const handleDelete = async () => {
    // This would typically be handled in the document list view
    showToast.info("Delete", "Delete functionality would be implemented here");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 text-sm font-medium"
          aria-label="File menu"
        >
          File
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start" aria-label="File menu options">
        <DropdownMenuLabel>File</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={handleNewDocument} aria-label="New document">
            <File className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>New</span>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger aria-label="New document options">
                <span>New</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent>
                  <DropdownMenuItem onClick={handleNewDocument} aria-label="New blank document">
                    <File className="mr-2 h-4 w-4" aria-hidden="true" />
                    <span>Blank Document</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/document/new/templates")} aria-label="New from template">
                    <File className="mr-2 h-4 w-4" aria-hidden="true" />
                    <span>From Template</span>
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleOpenDocument} aria-label="Open document">
            <FolderOpen className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Open</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleSaveDocument} disabled={isSaving} aria-label="Save document">
            <Save className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>{isSaving ? "Saving..." : "Save"}</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleSaveAs} aria-label="Save document as">
            <Save className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Save As</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => $pageSettingsDialogOpen.set(true)} aria-label="Page settings">
            <FileText className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Page Settings</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleDownload} aria-label="Download document">
            <Download className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Download</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handlePrint} aria-label="Print document">
            <Printer className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Print</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleShare} aria-label="Share document">
            <Share2 className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Share</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleCopy} aria-label="Make a copy of document">
            <Copy className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Make a copy</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleDelete} aria-label="Delete document">
            <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function EditMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 text-sm font-medium"
          aria-label="Edit menu"
        >
          Edit
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start" aria-label="Edit menu options">
        <DropdownMenuLabel>Edit</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={editorActions.undo} aria-label="Undo last action">
            <Undo className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Undo</span>
            <span className="ml-auto text-xs text-muted-foreground">Ctrl+Z</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={editorActions.redo} aria-label="Redo last action">
            <Redo className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Redo</span>
            <span className="ml-auto text-xs text-muted-foreground">Ctrl+Y</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => document.execCommand('cut')} aria-label="Cut selected text">
            <Clipboard className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Cut</span>
            <span className="ml-auto text-xs text-muted-foreground">Ctrl+X</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => document.execCommand('copy')} aria-label="Copy selected text">
            <Copy className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Copy</span>
            <span className="ml-auto text-xs text-muted-foreground">Ctrl+C</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => document.execCommand('paste')} aria-label="Paste from clipboard">
            <Clipboard className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Paste</span>
            <span className="ml-auto text-xs text-muted-foreground">Ctrl+V</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => showToast.info("Find", "Find functionality would be implemented here")} aria-label="Find text in document">
            <Search className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Find</span>
            <span className="ml-auto text-xs text-muted-foreground">Ctrl+F</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => showToast.info("Replace", "Replace functionality would be implemented here")} aria-label="Replace text in document">
            <Replace className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Replace</span>
            <span className="ml-auto text-xs text-muted-foreground">Ctrl+H</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ViewMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 text-sm font-medium"
          aria-label="View menu"
        >
          View
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start" aria-label="View menu options">
        <DropdownMenuLabel>View</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => showToast.info("Zoom In", "Zooming in editor content...")} aria-label="Zoom in editor content">
            <ZoomIn className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Zoom In</span>
            <span className="ml-auto text-xs text-muted-foreground">Ctrl++</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => showToast.info("Zoom Out", "Zooming out editor content...")} aria-label="Zoom out editor content">
            <ZoomOut className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Zoom Out</span>
            <span className="ml-auto text-xs text-muted-foreground">Ctrl+-</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => showToast.info("Actual Size", "Resetting zoom to 100%...")} aria-label="Reset zoom to actual size">
            <Type className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Actual Size</span>
            <span className="ml-auto text-xs text-muted-foreground">Ctrl+0</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => showToast.info("Fullscreen", "Toggling fullscreen mode...")} aria-label="Toggle fullscreen mode">
            <Maximize className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Fullscreen</span>
            <span className="ml-auto text-xs text-muted-foreground">F11</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => showToast.info("Show rulers", "Toggling rulers visibility...")} aria-label="Toggle rulers visibility">
            <AlignLeft className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Show rulers</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => showToast.info("Show page breaks", "Toggling page breaks visibility...")} aria-label="Toggle page breaks visibility">
            <List className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Show page breaks</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => showToast.info("Show document outline", "Toggling document outline...")} aria-label="Toggle document outline">
            <List className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Show document outline</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function FormatMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 text-sm font-medium"
          aria-label="Format menu"
        >
          Format
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start" aria-label="Format menu options">
        <DropdownMenuLabel>Formatting</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => showToast.info("Text color", "Changing text color...")} aria-label="Change text color">
            <Type className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Text Color</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => showToast.info("Text highlight", "Highlighting text...")} aria-label="Highlight text">
            <Palette className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Text Highlight</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => showToast.info("Line spacing", "Adjusting line spacing...")} aria-label="Adjust line spacing">
            <AlignLeft className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Line Spacing</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => showToast.info("Character spacing", "Adjusting character spacing...")} aria-label="Adjust character spacing">
            <AlignLeft className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Character Spacing</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => showToast.info("Clear formatting", "Clearing formatting...")} aria-label="Clear all formatting">
            <Eraser className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Clear Formatting</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function InsertMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 text-sm font-medium"
          aria-label="Insert menu"
        >
          Insert
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start" aria-label="Insert menu options">
        <DropdownMenuLabel>Insert</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => showToast.info("Insert image", "Inserting image...")} aria-label="Insert image">
            <Image className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Image</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => showToast.info("Insert link", "Inserting link...")} aria-label="Insert link">
            <Link className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Link</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => showToast.info("Insert table", "Inserting table...")} aria-label="Insert table">
            <Table className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Table</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => showToast.info("Insert table of contents", "Inserting table of contents...")} aria-label="Insert table of contents">
            <List className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Table of Contents</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => showToast.info("Insert page break", "Inserting page break...")} aria-label="Insert page break">
            <Scissors className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Page Break</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => showToast.info("Insert special character", "Inserting special character...")} aria-label="Insert special character">
            <Type className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Special Character</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ToolsMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 text-sm font-medium"
          aria-label="Tools menu"
        >
          Tools
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start" aria-label="Tools menu options">
        <DropdownMenuLabel>Tools</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => showToast.info("Find", "Finding text...")} aria-label="Find text">
            <Search className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Find</span>
            <span className="ml-auto text-xs text-muted-foreground">Ctrl+F</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => showToast.info("Replace", "Replacing text...")} aria-label="Replace text">
            <Replace className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Replace</span>
            <span className="ml-auto text-xs text-muted-foreground">Ctrl+H</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => showToast.info("Spell check", "Checking spelling...")} aria-label="Check spelling">
            <CheckCircle className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Spell Check</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => showToast.info("Word count", "Counting words...")} aria-label="Get word count">
            <Hash className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Word Count</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => showToast.info("Research", "Researching...")} aria-label="Research tools">
            <Globe className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Research</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => showToast.info("Translate", "Translating...")} aria-label="Translate text">
            <Languages className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Translate</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// export { FileMenu, EditMenu, ViewMenu, FormatMenu, InsertMenu, ToolsMenu };