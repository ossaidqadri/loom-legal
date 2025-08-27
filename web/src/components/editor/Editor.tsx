import { HocuspocusProvider } from "@hocuspocus/provider";

import { CollaborationCaret } from 'tiptap-collaboration-caret-plus/dist';
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import ListItem from "@tiptap/extension-list-item";
import { Button } from "@/components/ui/button";
import { Fragment, useState, useEffect } from "react";
import { Collaboration } from '@tiptap/extension-collaboration';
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
    Sparkles,
} from "lucide-react";
import { EditorAIChatPanel } from './editor-ai-chat-panel';


import {
    PaginationPlus,
    TablePlus,
    TableRowPlus,
    TableCellPlus,
    TableHeaderPlus,
} from "tiptap-pagination-plus/dist/";
import * as Y from 'yjs';

const TiptapEditor = ({
    documentId, hocusPocusHost = 'http://127.0.0.1:1234/',
}: { documentId: string, hocusPocusHost: string }) => {
    const [provider, setProvider] = useState<HocuspocusProvider | null>(null);
    const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);
    console.log('Initializing WebSocket provider for:', documentId);
    useEffect(() => {

        const hp = new HocuspocusProvider({ url: hocusPocusHost, name: documentId, document: new Y.Doc(), onSynced: () => setProvider(hp) });
    }, [documentId]);
    const editor = useEditor({
        immediatelyRender: false,
        shouldRerenderOnTransaction: true,
        extensions: [
            StarterKit.configure({
                // @ts-ignore
                history: false,
                heading: {
                    levels: [1, 2],
                },
                undoRedo: false,
            }),
            Underline,
            TextStyle,
            Color,
            TablePlus,
            TableRowPlus,
            TableCellPlus,
            TableHeaderPlus,
            ListItem,
            provider ? CollaborationCaret.configure({
                provider: provider,
                user: {
                    id: Math.random(),
                    name: `User ${Math.random().toString(36).substr(2, 5)}`,
                    color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
                },
            }) : null,
            provider ? Collaboration.configure({
                document: provider.document,
            }) : null,
            // Pagination plus does not require provider / yjs backend to settle. 
            // TODO: Update the dimentions on this page and link with the dimension selection menu's using nanostores
            PaginationPlus.configure({
                pageHeight: 842,
                pageGap: 20,
                pageBreakBackground: "var(--color-neutral-300)",
                pageHeaderHeight: 25,
                pageFooterHeight: 25,
                marginTop: 30,
                marginBottom: 50,
                marginLeft: 70,
                marginRight: 70,
                contentMarginTop: 30,
                contentMarginBottom: 30,
            }),
        ].filter(Boolean),
        content: {},
        editorProps: {
            attributes: {
                class:
                    "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[200px]",
            },
        },
    }, [provider]); // Add `provider` to the dependency array

    if (!editor) {
        return null;
    }
    window.editor = editor;


    const insertTable = () => {
        editor
            .chain()
            .focus()
            .insertTable({ rows: 3, cols: 4, withHeaderRow: true })
            .run();
    };

    const addColumnBefore = () => {
        editor.chain().focus().addColumnBefore().run();
    };

    const addColumnAfter = () => {
        editor.chain().focus().addColumnAfter().run();
    };

    const addRowBefore = () => {
        editor.chain().focus().addRowBefore().run();
    };

    const addRowAfter = () => {
        editor.chain().focus().addRowAfter().run();
    };

    const deleteTable = () => {
        editor.chain().focus().deleteTable().run();
    };
    /** 
     * Huge TODO
     *
     *  Migrate the Editor controls code to another component, 
     * editor-controls.tsx, make the editor/editor main export.
     * Use nanostore atoms (state/editor) for buttons and more.
     * 
     * Create new component esign-overlay.tsx with nanostores and react-signature-canvas and some math to create Esign feature. 
     * (Should only be visible on sharing more here: '/documentation/e-signature.md)
     * 
     * Fix UI colors of the tables themselves, (they are currently white so not visible on the page. They work though).
     * 
     * Integrate Other services / components such as AI prompts: more at /documentation/editor-ai.md
     * 
     */
    return (
        <Fragment>
            <div className="sticky top-0 z-[10] border border-t-none  backdrop-blur-md">
                <div className=" max-w-2xl mx-auto px-4 flex flex-wrap gap-1">
                    <div className="flex flex-wrap gap-0.5">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => editor.chain().focus().undo().run()}
                        >
                            <Undo className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => editor.chain().focus().redo().run()}
                        >
                            <Redo className="h-4 w-4" />
                        </Button>
                        <div className="border-l mx-1" />
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                                editor.chain().focus().toggleHeading({ level: 1 }).run()
                            }
                            className={
                                editor.isActive("heading", { level: 1 }) ? "bg-muted" : ""
                            }
                        >
                            <Heading1 className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                                editor.chain().focus().toggleHeading({ level: 2 }).run()
                            }
                            className={
                                editor.isActive("heading", { level: 2 }) ? "bg-muted" : ""
                            }
                        >
                            <Heading2 className="h-4 w-4" />
                        </Button>
                    </div>
                    <div className="border-l mx-1" />
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleBold().run()}
                        className={editor.isActive("bold") ? "bg-muted" : ""}
                    >
                        <Bold className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleItalic().run()}
                        className={editor.isActive("italic") ? "bg-muted" : ""}
                    >
                        <Italic className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleUnderline().run()}
                        className={editor.isActive("underline") ? "bg-muted" : ""}
                    >
                        <UnderlineIcon className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleStrike().run()}
                        className={editor.isActive("strike") ? "bg-muted" : ""}
                    >
                        <Strikethrough className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleCode().run()}
                        className={editor.isActive("code") ? "bg-muted" : ""}
                    >
                        <Code className="h-4 w-4" />
                    </Button>
                    <div className="border-l mx-1" />
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleBulletList().run()}
                        className={editor.isActive("bulletList") ? "bg-muted" : ""}
                    >
                        <List className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleOrderedList().run()}
                        className={editor.isActive("orderedList") ? "bg-muted" : ""}
                    >
                        <ListOrdered className="h-4 w-4" />
                    </Button>
                    <div className="border-l mx-1" />
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => editor.chain().focus().toggleBlockquote().run()}
                        className={editor.isActive("blockquote") ? "bg-muted" : ""}
                    >
                        <Quote className="h-4 w-4" />
                    </Button>
                    <div className="border-l mx-1" />
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={insertTable}
                        className={editor.isActive("table") ? "bg-muted" : ""}
                    >
                        <TableIcon className="h-4 w-4" />
                    </Button>
                    {editor.isActive("table") && (
                        <>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={addColumnBefore}
                                className="text-xs"
                            >
                                ←Col
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={addColumnAfter}
                                className="text-xs"
                            >
                                Col→
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={addRowBefore}
                                className="text-xs"
                            >
                                ↑Row
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={addRowAfter}
                                className="text-xs"
                            >
                                Row↓
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={deleteTable}
                                className="text-destructive"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </>
                    )}
                    <div className="border-l mx-1" />
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsAIPanelOpen(!isAIPanelOpen)}
                        className={isAIPanelOpen ? "bg-muted" : ""}
                    >
                        <Sparkles className="h-4 w-4" />
                    </Button>
                </div>
            </div>
            <div className="max-w-2xl mx-auto relative my-4">
                <EditorContent
                    editor={editor}
                    className="w-full bg-white relative"
                    id="editor"
                />
            </div>
            
            {/* AI Chat Panel */}
            <EditorAIChatPanel
                isOpen={isAIPanelOpen}
                onClose={() => setIsAIPanelOpen(false)}
            />
        </Fragment>
    );
};

export default TiptapEditor;