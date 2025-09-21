import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import Underline from "@tiptap/extension-underline";
import { FontSize, TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import ListItem from "@tiptap/extension-list-item";
import { useEffect, useMemo, lazy, Suspense, useRef, Fragment, useState } from "react";
import { useStore } from "@nanostores/react";
import { Collaboration } from '@tiptap/extension-collaboration';
import { editorActions, editorFormatState, editorUIState } from '@/state/editor';
import * as Y from 'yjs';
import { computed } from "nanostores";
import { EditorControls } from "./editor-controls";
import { PaginationPlus } from "tiptap-pagination-plus/dist/PaginationPlus";
import TableCellPlus from "tiptap-pagination-plus/dist/TableCellPlus";
import TableHeaderPlus from "tiptap-pagination-plus/dist/TableHeaderPlus";
import TablePlus from "tiptap-pagination-plus/dist/TablePlus";
import TableRowPlus from "tiptap-pagination-plus/dist/TableRowPlus";
import CollaborationCaret from "tiptap-collaboration-caret-plus/dist";
import { debounce } from "@repo/shadcn-ui/lib/utils";
import { cn } from "@/lib/utils";
import { $currentUser } from "@repo/shadcn-ui/state/auth";

const EditorAIChatPanel = lazy(() => import('./editor-ai-chat-panel').then(m => ({ default: m.EditorAIChatPanel })));
const AIFab = lazy(() => import('./ai-fab').then(m => ({ default: m.AIFab })));
const EditorStatusBar = lazy(() => import('./editor-controls').then(m => ({ default: m.EditorStatusBar })));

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
const yDoc = new Y.Doc();
const DocumentEditor = ({
    documentId,
    hocusPocusHost = 'http://localhost:1234/',
}: {
    documentId: string,
    hocusPocusHost: string
}) => {
    const [provider, setProvider] = useState<HocuspocusProvider | null>(null);
    // Subscribe to AI panel state for responsive layout
    const isAIPanelOpen = useStore(computed(editorUIState, (state) => state.isAIPanelOpen));

    const currentUser = useStore($currentUser)

    // Initialize provider with cleanup
    useEffect(() => {
        let hp: HocuspocusProvider | null = null;
        let mounted = true;

        const initProvider = async () => {
            try {
                const { HocuspocusProvider } = await import("@hocuspocus/provider");

                if (!mounted) return;

                hp = new HocuspocusProvider({
                    url: hocusPocusHost,
                    name: documentId,
                    onConnect: () => {
                        if (!mounted) return;
                        setProvider(hp);
                        editorUIState.set({ ...editorUIState.get(), isConnected: true });
                        console.log('Provider connected:', hp);
                    },
                    onDisconnect: () => {
                        if (!mounted) return;
                        editorUIState.set({ ...editorUIState.get(), isConnected: false });
                    },
                    document: yDoc,
                    onSynced: () => {
                        if (!mounted) return;
                        editorUIState.set({ ...editorUIState.get(), isConnected: true });
                        console.log('Provider synced');
                    }
                });
            } catch (error) {
                console.error('Failed to initialize provider:', error);
            }
        };

        initProvider();

        return () => {
            mounted = false;
            if (hp) {
                editorUIState.set({ ...editorUIState.get(), isConnected: false });
                hp.destroy();
                setProvider(null);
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
            FontSize,
            Color,
            ListItem,
            TablePlus,
            TableRowPlus,
            TableCellPlus,
            TableHeaderPlus,
            PaginationPlus.configure({
                ...PAGINATION_CONFIG,
                onPageCountChange: (t: number) => editorUIState.set({ ...editorUIState.get(), totalPages: t })
            }),
            CollaborationCaret.configure({
                provider: provider,
                user: {
                    id: currentUser?.id,
                    name: currentUser?.displayName,
                    color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,                
                },
            }),
            // @ts-ignore
            Collaboration.configure({
                document: yDoc,
            }),
        ],
        onSelectionUpdate: debounce(({ editor }) => {
            const { view, state } = editor;
            const { from, to } = view.state.selection;
            const selectedText = state.doc.textBetween(from, to, '');
            if (selectedText) editorActions.setSelectedText(selectedText);
        }, 300),
        onCreate: ({ editor }) => {
            editorActions.setEditor(editor);
            console.log('Editor created with extensions:', editor.extensionManager.extensions.map(e => e.name));
        },
        content: {},
        editorProps,
    }, [provider?.isAttached]); // Recreate editor when provider changes
    return (
        <Fragment>
            {/* Editor Controls Toolbar - Position fixed to handle sidebar properly */}
            <div className="sticky top-0 z-[10] bg-background/10 backdrop-blur-sm shadow-sm">
                <div
                    className={cn(
                        "transition-all duration-300 ease-in-out",
                        isAIPanelOpen ? "mr-80" : "mr-0"
                    )}
                >
                    <Suspense fallback={<div className="h-12 bg-neutral-200 animate-pulse" />}>
                        <EditorControls />
                    </Suspense>
                </div>
            </div>

            {/* Document content area with responsive padding */}
            <div
                className={cn(
                    "md:py-[2.5rem] max-h-full overflow-y-scroll transition-all duration-300 ease-in-out",
                    isAIPanelOpen ? "pr-80" : "pr-0"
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
                    "sticky bottom-0 right-0 w-full bg-background/10 backdrop-blur-sm transition-all duration-300 ease-in-out",
                    isAIPanelOpen ? "pr-80" : "pr-0"
                )}
            >
                <Suspense fallback={<div className="h-8 bg-neutral-100 animate-pulse" />}>
                    <EditorStatusBar />
                </Suspense>
            </div>

            {/* AI Floating Action Button */}
            <Suspense fallback={null}>
                <AIFab />
            </Suspense>

            {/* AI Chat Panel - Now as a sidebar */}
            <Suspense fallback={null}>
                <EditorAIChatPanel />
            </Suspense>
        </Fragment>
    );
};

export default DocumentEditor;