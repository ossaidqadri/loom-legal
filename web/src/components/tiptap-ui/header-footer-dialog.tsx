"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Color from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Editor } from "@tiptap/react";
import type { PaginationPlusOptions, PageNumber } from "tiptap-pagination-plus";
import { cn } from "@/lib/utils";
import { Button } from "@/components/tiptap-ui-primitive/button";
import { Settings } from "lucide-react";

interface HeaderFooterDialogProps {
  editor: Editor;
  className?: string;
}

type Side = "header-left" | "header-right" | "footer-left" | "footer-right";

const SIDE_LABELS: Record<Side, string> = {
  "header-left": "Header Left",
  "header-right": "Header Right",
  "footer-left": "Footer Left",
  "footer-right": "Footer Right",
};

const SIDE_STYLES: Record<Side, { top: number; bottom: number; width: number }> = {
  "header-left": { top: 0, bottom: 0, width: 794 },
  "header-right": { top: 0, bottom: 0, width: 794 },
  "footer-left": { top: 0, bottom: 0, width: 794 },
  "footer-right": { top: 0, bottom: 0, width: 794 },
};

function useHeaderFooterEditor(side: Side) {
  const label = SIDE_LABELS[side];

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      Color,
    ],
    content: label,
    editorProps: {
      attributes: {
        class: "prose prose-sm dark:prose-invert max-w-none",
      },
    },
  });

  return editor;
}

function MiniToolbar({ editor }: { editor: Editor }) {
  if (!editor) return null;
  return (
    <div className="flex items-center gap-1 border-b p-1 bg-muted/50">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={cn("h-7 px-2 text-xs", editor.isActive("bold") && "bg-muted")}
      >
        B
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={cn("h-7 px-2 text-xs italic", editor.isActive("italic") && "bg-muted")}
      >
        I
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        className={cn("h-7 px-2 text-xs underline", editor.isActive("underline") && "bg-muted")}
      >
        U
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        className={cn("h-7 px-2 text-xs line-through", editor.isActive("strike") && "bg-muted")}
      >
        S
      </Button>
    </div>
  );
}

export function HeaderFooterDialog({ editor, className }: HeaderFooterDialogProps) {
  const [open, setOpen] = useState(false);
  const [focusedSide, setFocusedSide] = useState<Side>("header-left");
  const [config, setConfig] = useState<PaginationPlusOptions | null>(null);

  // 4 mini-editors, one per side
  const headerLeftEditor = useHeaderFooterEditor("header-left");
  const headerRightEditor = useHeaderFooterEditor("header-right");
  const footerLeftEditor = useHeaderFooterEditor("footer-left");
  const footerRightEditor = useHeaderFooterEditor("footer-right");

  const editors: Record<Side, typeof headerLeftEditor> = {
    "header-left": headerLeftEditor,
    "header-right": headerRightEditor,
    "footer-left": footerLeftEditor,
    "footer-right": footerRightEditor,
  };

  // Load current config when dialog opens
  useEffect(() => {
    if (open) {
      const ext = editor.extensionManager.extensions.find(
        (e) => e.name === "PaginationPlus"
      );
      if (ext?.options) {
        const opts = ext.options as PaginationPlusOptions;
        setConfig(opts);
        // Populate editors with current values
        headerLeftEditor?.commands.setContent(opts.headerLeft || "");
        headerRightEditor?.commands.setContent(opts.headerRight || "");
        footerLeftEditor?.commands.setContent(opts.footerLeft || "");
        footerRightEditor?.commands.setContent(opts.footerRight || "");
      }
    }
  }, [open, editor]);

  const maxHeaderHeight = useMemo(
    () => (config ? Math.floor((config.pageHeight * 0.35) - config.marginTop - config.contentMarginTop) : 100),
    [config]
  );
  const maxFooterHeight = useMemo(
    () => (config ? Math.floor((config.pageHeight * 0.35) - config.marginBottom - config.contentMarginBottom) : 100),
    [config]
  );

  const handleSave = useCallback(() => {
    if (!headerLeftEditor || !headerRightEditor || !footerLeftEditor || !footerRightEditor) return;
    editor
      .chain()
      .focus()
      .updateHeaderContent(
        headerLeftEditor.getHTML(),
        headerRightEditor.getHTML()
      )
      .run();
    editor
      .chain()
      .focus()
      .updateFooterContent(
        footerLeftEditor.getHTML(),
        footerRightEditor.getHTML()
      )
      .run();
    setOpen(false);
  }, [editor, headerLeftEditor, headerRightEditor, footerLeftEditor, footerRightEditor]);

  const focusedEditor = editors[focusedSide];
  const styles = SIDE_STYLES[focusedSide];
  const maxHeight = focusedSide.startsWith("header") ? maxHeaderHeight : maxFooterHeight;

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="ghost" size="sm" className={cn("h-8 w-8 p-0", className)}>
          <Settings className="h-4 w-4" />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-background rounded-lg shadow-lg w-[860px] max-h-[85vh] flex flex-col overflow-hidden"
          onInteractOutside={(e) => e.preventDefault()}
        >
          <div className="flex items-center justify-between border-b px-4 py-3">
            <Dialog.Title className="text-base font-semibold">
              Header & Footer
            </Dialog.Title>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button variant="default" size="sm" onClick={handleSave}>
                Save
              </Button>
            </div>
          </div>

          {focusedEditor && (
            <div className="border-b px-4 py-2 bg-muted/30">
              <MiniToolbar editor={focusedEditor} />
            </div>
          )}

          <div className="flex flex-1 overflow-hidden">
            {/* Side selector sidebar */}
            <div className="w-40 border-r shrink-0 py-2 space-y-1 px-2">
              {(Object.keys(editors) as Side[]).map((side) => (
                <button
                  key={side}
                  onClick={() => setFocusedSide(side)}
                  className={cn(
                    "w-full text-left rounded px-2 py-1.5 text-xs font-medium transition-colors",
                    focusedSide === side
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  )}
                >
                  {SIDE_LABELS[side]}
                </button>
              ))}
              <p className="pt-3 px-2 text-[10px] text-muted-foreground leading-relaxed">
                Use {"{page}"} for page number.
                <br />
                Bold, italic, underline supported.
              </p>
            </div>

            {/* Editor preview area */}
            <div className="flex-1 overflow-y-auto p-4 bg-muted/20">
              {config ? (
                <div
                  className="relative mx-auto bg-white shadow-sm"
                  style={{
                    width: styles.width,
                    height: focusedSide.startsWith("header")
                      ? config.marginTop
                      : config.marginBottom,
                    overflow: "hidden",
                  }}
                >
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ maxHeight: maxHeight }}
                  >
                    <EditorContent
                      editor={focusedEditor}
                      className={cn(
                        "h-full overflow-y-auto",
                        focusedEditor?.isEmpty && "is-empty"
                      )}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
                  Loading...
                </div>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
