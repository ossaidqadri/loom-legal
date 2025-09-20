import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import Underline from "@tiptap/extension-underline";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import ListItem from "@tiptap/extension-list-item";
import { useState, useEffect, useMemo, lazy, Suspense, useRef, Fragment } from "react";
import { useStore } from "@nanostores/react";
import { Collaboration } from '@tiptap/extension-collaboration';
import { editorActions, editorFormatState, editorUIState } from '@/state/editor';
import * as Y from 'yjs';
import { computed } from "nanostores";
import { EditorControls } from "./editor-controls";
import type { PaginationPlusConfig } from "@repo/shadcn-ui/lib/page-config";
import { PaginationPlus } from "tiptap-pagination-plus/dist/PaginationPlus";
import TableCellPlus from "tiptap-pagination-plus/dist/TableCellPlus";
import TableHeaderPlus from "tiptap-pagination-plus/dist/TableHeaderPlus";
import TablePlus from "tiptap-pagination-plus/dist/TablePlus";
import TableRowPlus from "tiptap-pagination-plus/dist/TableRowPlus";
import CollaborationCaret from "tiptap-collaboration-caret-plus/dist";
import { debounce } from "@repo/shadcn-ui/lib/utils";
import { cn } from "@/lib/utils";

const EditorAIChatPanel = lazy(() => import('./editor-ai-chat-panel').then(m => ({ default: m.EditorAIChatPanel })));
const EditorAIBar = lazy(() => import('./editor-ai-bar').then(m => ({ default: m.EditorAIBar })));
const AIFab = lazy(() => import('./ai-fab').then(m => ({ default: m.AIFab })));
// const EditorControls = lazy(() => import('./editor-controls').then(m => ({ default: m.EditorControls })));
const EditorStatusBar = lazy(() => import('./editor-controls').then(m => ({ default: m.EditorStatusBar })));

// Memoized user configuration
const createUserConfig = () => ({
    id: Math.random(),
    name: `User ${Math.random().toString(36).substr(2, 5)}`,
    color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
});

// Fixed pagination config to prevent memory leaks
const PAGINATION_CONFIG = {
    pageHeight: 842, // Letter height (11" × 96dpi)
    pageGap: 20,
    pageGapBorderSize: 1,
    pageBreakBackground: "var(--color-neutral-200)",
    pageHeaderHeight: 0,
    pageFooterHeight: 0,
    footerRight: '',
    footerLeft: '',
    headerRight: '',
    headerLeft: '',
    marginTop: 72,    // 1" margins (1" × 72pt)
    marginBottom: 72,
    marginLeft: 72,
    marginRight: 72,
    contentMarginTop: 0,
    contentMarginBottom: 0,
};

const DocumentEditor = ({
    documentId,
    hocusPocusHost = 'http://127.0.0.1:1234/',
}: {
    documentId: string,
    hocusPocusHost: string
}) => {
    const provider = useRef<HocuspocusProvider | null>(null);
    const isCtrlPressed = useRef(false);
    
    // Subscribe to AI panel state for responsive layout
    const isAIPanelOpen = useStore(computed(editorUIState, (state) => state.isAIPanelOpen));

    // Memoize user config to prevent recreation
    const userConfig = useMemo(() => createUserConfig(), []);

    const aiBarListener = useMemo(() => (e: KeyboardEvent) => {
        // Only prevent default on the specific shortcut to avoid blocking other keybindings
        if (!editorUIState.get().isAIBarOpen && e.key.toLowerCase() === '/' && isCtrlPressed.current) {
            e.preventDefault();
            editorActions.setAIBarOpen(true);
        } 
        if (e.key.toLowerCase() === 'control') {
            isCtrlPressed.current = true;
        }
    }, [isCtrlPressed]);

    const aiBarKeyUpListener = (e: KeyboardEvent) => {
        if (e.key.toLowerCase() === 'control') {
            isCtrlPressed.current = false;
        }
    };

    // Load collaboration components asynchronously and add keyboard listeners
    useEffect(() => {
        window.addEventListener('keydown', aiBarListener);
        window.addEventListener('keyup', aiBarKeyUpListener);
        return () => {
            window.removeEventListener('keydown', aiBarListener);
            window.removeEventListener('keyup', aiBarKeyUpListener);
        };
    }, []);

    // Initialize provider with cleanup
    useEffect(() => {
        let hp: HocuspocusProvider | null = null;
        let isMounted = true;

        const initProvider = async () => {
            try {
                const { HocuspocusProvider } = await import("@hocuspocus/provider");

                if (isMounted) {
                    hp = new HocuspocusProvider({
                        url: hocusPocusHost,
                        name: documentId,
                        onConnect: () =>
                            editorUIState.set({ ...editorUIState.get(), isConnected: true }),
                        onDisconnect: () =>
                            editorUIState.set({ ...editorUIState.get(), isConnected: false }),
                        document: new Y.Doc(),
                        onSynced: () => {
                            if (isMounted) {
                                provider.current = (hp);
                                editorUIState.set({ ...editorUIState.get(), isConnected: true });
                            }
                        }
                    });
                }
            } catch (error) {
                console.error('Failed to initialize provider:', error);
            }
        };

        if (!provider) initProvider();

        return () => {
            isMounted = false;
            if (hp) {
                editorUIState.set({ ...editorUIState.get(), isConnected: false });
                hp.destroy();
            }
        };
    }, [documentId, hocusPocusHost]);

    // Memoize editor props
    const editorProps = useMemo(() => ({
        attributes: {
            class: "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[200px]",
        },
    }), []);

    const editor = useEditor({
        immediatelyRender: false,
        shouldRerenderOnTransaction: false,
        autofocus: true,
        extensions: [
            StarterKit.configure({
                // @ts-ignore
                history: false,
                heading: { levels: [1, 2] },
                undoRedo: false,
            }),
            Underline,
            TextStyle,
            Color,
            ListItem,
            TablePlus,
            TableRowPlus,
            TableCellPlus,
            TableHeaderPlus,
            PaginationPlus.configure({
                ...PAGINATION_CONFIG,
                onPageCountChange: (t: number) => editorUIState.set({ ...editorUIState.get(), totalPages: t })
            })
        ],
        onSelectionUpdate: debounce(({ editor }) => {
            const { view, state } = editor;
            const { from, to } = view.state.selection;
            const selectedText = state.doc.textBetween(from, to, '');
            if (selectedText) editorActions.setSelectedText(selectedText);
        }, 300),
        onCreate: () => editorActions.setEditor(editor),
        content: {},
        editorProps,
    }, []); // Don't recreate editor - let PaginationPlus handle config changes

    useEffect(() => {
        if (!editor?.isInitialized) return;
        const baseExtensions = editor?.extensionManager.extensions;
        // Add collaboration extensions if provider is ready
        if (baseExtensions && provider.current) {
            baseExtensions.push(
                CollaborationCaret.configure({
                    provider: provider.current,
                    user: userConfig,
                }),
                // @ts-ignore
                Collaboration.configure({
                    document: provider.current.document,
                })
            );
        }
    }, [provider.current, userConfig, editor?.isInitialized]);

    return (
        <Fragment>
            {/* Main container wrapper for responsive layout */}
            <div className="flex flex-col h-full relative">
                {/* Editor Controls Toolbar - Now responsive to sidebar */}
                <div 
                    className={cn(
                        "transition-all duration-300 ease-in-out",
                        isAIPanelOpen && "mr-80" // Adjust toolbar width when AI panel is open
                    )}
                >
                    <Suspense fallback={<div className="h-12 bg-neutral-200 animate-pulse" />}>
                        <EditorControls />
                    </Suspense>
                </div>

                {/* Document content area with responsive margin */}
                <div 
                    className={cn(
                        "md:py-[2.5rem] max-h-full overflow-y-scroll transition-all duration-300 ease-in-out",
                        isAIPanelOpen && "mr-80" // Add right margin when AI panel is open (320px = w-80)
                    )}
                >
                    <div className="max-w-2xl mx-auto">
                        <EditorContent
                            editor={editor}
                            className="unset-all w-full bg-white"
                        />
                    </div>
                </div>

                {/* Editor Status Bar */}
                <div 
                    className={cn(
                        "sticky bottom-0 right-0 w-full transition-all duration-300 ease-in-out",
                        isAIPanelOpen && "mr-80" // Adjust status bar width when AI panel is open
                    )}
                >
                    <Suspense fallback={<div className="h-8 bg-neutral-100 animate-pulse" />}>
                        <EditorStatusBar />
                    </Suspense>
                </div>
            </div>

            {/* AI Floating Action Button */}
            <Suspense fallback={null}>
                <AIFab />
            </Suspense>

            {/* AI Chat Panel - Now as a sidebar */}
            <Suspense fallback={null}>
                <EditorAIChatPanel />
            </Suspense>

            {/* AI Bar */}
            <Suspense fallback={null}>
                <EditorAIBar />
            </Suspense>
        </Fragment>
    );
};

export default DocumentEditor;