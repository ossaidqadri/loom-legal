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

interface HeaderFooterDialogProps {
  editor: Editor;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  pageNumber?: PageNumber | null;
  className?: string;
}

type Side = "header-left" | "header-right" | "footer-left" | "footer-right";

const SIDE_LABELS: Record<Side, string> = {
  "header-left": "Header Left",
  "header-right": "Header Right",
  "footer-left": "Footer Left",
  "footer-right": "Footer Right",
};

function useHeaderFooterEditor(initialContent: string) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit, Underline, TextStyle, Color],
    content: initialContent,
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
        className={cn(
          "h-7 px-2 text-xs",
          editor.isActive("bold") && "bg-muted"
        )}
      >
        B
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={cn(
          "h-7 px-2 text-xs italic",
          editor.isActive("italic") && "bg-muted"
        )}
      >
        I
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        className={cn(
          "h-7 px-2 text-xs underline",
          editor.isActive("underline") && "bg-muted"
        )}
      >
        U
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        className={cn(
          "h-7 px-2 text-xs line-through",
          editor.isActive("strike") && "bg-muted"
        )}
      >
        S
      </Button>
    </div>
  );
}

export function HeaderFooterDialog({
  editor,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  pageNumber: controlledPageNumber,
  className,
}: HeaderFooterDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = controlledOnOpenChange ?? setInternalOpen;

  const [focusedSide, setFocusedSide] = useState<Side>("header-left");
  const [config, setConfig] = useState<PaginationPlusOptions | null>(null);
  const [differentForThisPage, setDifferentForThisPage] = useState(false);

  // 4 mini-editors, one per side
  const headerLeftEditor = useHeaderFooterEditor("Header Left");
  const headerRightEditor = useHeaderFooterEditor("Header Right");
  const footerLeftEditor = useHeaderFooterEditor("Footer Left");
  const footerRightEditor = useHeaderFooterEditor("Footer Right");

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

        // Check if this page has custom content
        if (
          controlledPageNumber &&
          (controlledPageNumber in (opts.customHeader ?? {}) ||
            controlledPageNumber in (opts.customFooter ?? {}))
        ) {
          setDifferentForThisPage(true);
        } else {
          setDifferentForThisPage(false);
        }

        // Populate editors with current values
        updateEditorContent(controlledPageNumber ?? null, opts);
      }
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateEditorContent = useCallback(
    (pageNum: PageNumber | null, opts: PaginationPlusOptions) => {
      let headerLeft = opts.headerLeft ?? "";
      let headerRight = opts.headerRight ?? "";
      let footerLeft = opts.footerLeft ?? "";
      let footerRight = opts.footerRight ?? "";

      if (pageNum && opts.customHeader?.[pageNum]) {
        headerLeft = opts.customHeader[pageNum].headerLeft ?? headerLeft;
        headerRight = opts.customHeader[pageNum].headerRight ?? headerRight;
      }
      if (pageNum && opts.customFooter?.[pageNum]) {
        footerLeft = opts.customFooter[pageNum].footerLeft ?? footerLeft;
        footerRight = opts.customFooter[pageNum].footerRight ?? footerRight;
      }

      headerLeftEditor?.commands.setContent(headerLeft);
      headerRightEditor?.commands.setContent(headerRight);
      footerLeftEditor?.commands.setContent(footerLeft);
      footerRightEditor?.commands.setContent(footerRight);
    },
    [headerLeftEditor, headerRightEditor, footerLeftEditor, footerRightEditor]
  );

  const handleDifferentForThisPageChange = useCallback(
    (checked: boolean) => {
      setDifferentForThisPage(checked);
      updateEditorContent(
        checked ? controlledPageNumber ?? null : null,
        config as PaginationPlusOptions
      );
    },
    [updateEditorContent, controlledPageNumber, config]
  );

  const maxHeaderHeight = useMemo(
    () =>
      config
        ? Math.floor(
            config.pageHeight * 0.35 -
              config.marginTop -
              config.contentMarginTop
          )
        : 100,
    [config]
  );
  const maxFooterHeight = useMemo(
    () =>
      config
        ? Math.floor(
            config.pageHeight * 0.35 -
              config.marginBottom -
              config.contentMarginBottom
          )
        : 100,
    [config]
  );

  const handleSave = useCallback(() => {
    if (
      !headerLeftEditor ||
      !headerRightEditor ||
      !footerLeftEditor ||
      !footerRightEditor
    )
      return;

    const headerLeftContent = headerLeftEditor.getHTML();
    const headerRightContent = headerRightEditor.getHTML();
    const footerLeftContent = footerLeftEditor.getHTML();
    const footerRightContent = footerRightEditor.getHTML();

    if (differentForThisPage && controlledPageNumber) {
      editor
        .chain()
        .focus()
        .updateHeaderContent(
          headerLeftContent,
          headerRightContent,
          controlledPageNumber
        )
        .run();
      editor
        .chain()
        .focus()
        .updateFooterContent(
          footerLeftContent,
          footerRightContent,
          controlledPageNumber
        )
        .run();
    } else {
      editor.chain().focus().updateHeaderContent(headerLeftContent, headerRightContent).run();
      editor.chain().focus().updateFooterContent(footerLeftContent, footerRightContent).run();
    }
    setOpen(false);
  }, [
    editor,
    headerLeftEditor,
    headerRightEditor,
    footerLeftEditor,
    footerRightEditor,
    differentForThisPage,
    controlledPageNumber,
    setOpen,
  ]);

  const focusedEditor = editors[focusedSide];

  if (
    !headerLeftEditor ||
    !footerLeftEditor ||
    !footerRightEditor ||
    !headerRightEditor ||
    !config
  ) {
    return null;
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-background rounded-lg shadow-lg w-[860px] max-h-[85vh] flex flex-col overflow-hidden header-footer-container"
          onInteractOutside={(e) => e.preventDefault()}
        >
          <div className="flex items-center justify-between border-b px-4 py-3">
            <Dialog.Title className="text-base font-semibold">
              Edit Header & Footer
              {controlledPageNumber ? (
                <span className="text-2xl float-end ml-2 text-muted-foreground">
                  Page {controlledPageNumber}
                </span>
              ) : null}
            </Dialog.Title>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setOpen(false)}
                className="text-red-500 hover:text-red-600 hover:bg-red-300"
              >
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
            <div className="w-40 shrink-0 border-r py-2 space-y-1 px-2">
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
                Use{" "}
                <code className="bg-muted px-0.5 rounded">
                  {"{page}"}
                </code>{" "}
                for page number.
              </p>
            </div>

            {/* Editor preview area */}
            <div className="flex-1 overflow-y-auto p-4 bg-muted/20">
              <div
                className="relative mx-auto bg-white shadow-sm"
                style={{
                  width: config.pageWidth,
                  paddingTop: config.marginTop,
                  paddingLeft: config.marginLeft,
                  paddingRight: config.marginRight,
                }}
              >
                {/* Header area */}
                <div className="flex justify-between border-b border-l border-r">
                  <EditorContent
                    editor={headerLeftEditor}
                    className={cn(
                      "header-left-editor editor-container overflow-hidden min-w-[100px]",
                      headerLeftEditor?.isEmpty && "is-empty"
                    )}
                    style={{ maxHeight: `${maxHeaderHeight}px` }}
                  />
                  <EditorContent
                    editor={headerRightEditor}
                    className={cn(
                      "header-right-editor editor-container overflow-hidden min-w-[100px]",
                      headerRightEditor?.isEmpty && "is-empty"
                    )}
                    style={{ maxHeight: `${maxHeaderHeight}px` }}
                  />
                </div>

                {/* Content gap */}
                <div className="text-center bg-gray-200 py-2 my-0.5">
                  Content gap
                </div>

                {/* Footer area */}
                <div className="flex justify-between border-t border-l border-b">
                  <EditorContent
                    editor={footerLeftEditor}
                    className={cn(
                      "footer-left-editor editor-container overflow-hidden min-w-[100px]",
                      footerLeftEditor?.isEmpty && "is-empty"
                    )}
                    style={{ maxHeight: `${maxFooterHeight}px` }}
                  />
                  <EditorContent
                    editor={footerRightEditor}
                    className={cn(
                      "footer-right-editor editor-container overflow-hidden min-w-[100px]",
                      footerRightEditor?.isEmpty && "is-empty"
                    )}
                    style={{ maxHeight: `${maxFooterHeight}px` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer with per-page checkbox */}
          <div className="flex items-center justify-between border-t px-4 py-3">
            <div className="flex items-center gap-2">
              {controlledPageNumber && (
                <>
                  <input
                    type="checkbox"
                    id="different-for-this-page"
                    className="h-4 w-4 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 accent-blue-600"
                    checked={differentForThisPage}
                    onChange={(e) =>
                      handleDifferentForThisPageChange(e.target.checked)
                    }
                  />
                  <label
                    htmlFor="different-for-this-page"
                    className="text-sm text-muted-foreground"
                  >
                    Different for this page
                  </label>
                </>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
