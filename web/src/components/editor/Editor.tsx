import { CollaborationCaret } from 'tiptap-collaboration-caret-plus/dist';
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import Underline from "@tiptap/extension-underline";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import ListItem from "@tiptap/extension-list-item";
import { Fragment, useState, useEffect } from "react";
import { useStore } from "@nanostores/react";
import { Collaboration } from '@tiptap/extension-collaboration';
import { EditorAIChatPanel } from './editor-ai-chat-panel';
import { AIFab } from './ai-fab';
import { EditorControls, EditorStatusBar } from './editor-controls';
import { editorActions, editorUIState } from '@/state/editor';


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
    const uiState = useStore(editorUIState);
    useEffect(() => {
        console.log('Initializing WebSocket provider for:', documentId);
        let hp: HocuspocusProvider | null;
        import("@hocuspocus/provider").then(({ HocuspocusProvider }) => {
            hp = new HocuspocusProvider({ url: hocusPocusHost, name: documentId, document: new Y.Doc(), onSynced: () => setProvider(hp) })
        })
        return () => {
            if (hp) hp.destroy();
        }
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

    // Set up editor in nano store when available
    useEffect(() => {
        if (editor) {
            editorActions.setEditor(editor);
            window.editor = editor;
        }
        return () => {
            if (editor) {
                editorActions.setEditor(null);
            }
        };
    }, [editor]);


    return (
        <div className='relative min-h-screen'>
            {/* Editor Controls Toolbar */}
            <EditorControls />
            <div className="max-w-2xl flex-1 mx-auto relative my-4">
                {editor && <EditorContent
                    editor={editor}
                    className="w-full bg-white relative"
                    id="editor"
                />}
            </div>

            {/* Editor Status Bar */}
            <div className="sticky bottom-0 right-0 w-full">
                <EditorStatusBar />
            </div>

            {/* AI Floating Action Button */}
            <AIFab
                isOpen={uiState.isAIPanelOpen}
                onClick={editorActions.toggleAIPanel}
            />

            {/* AI Chat Panel */}
            <EditorAIChatPanel
                isOpen={uiState.isAIPanelOpen}
                onClose={() => editorActions.setAIPanelOpen(false)}
            />
        </div>
    );
};

export default TiptapEditor;