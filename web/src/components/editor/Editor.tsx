import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import Underline from "@tiptap/extension-underline";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import ListItem from "@tiptap/extension-list-item";
import { useState, useEffect, useCallback, useMemo, lazy, Suspense } from "react";
import { useStore } from "@nanostores/react";
import { Collaboration } from '@tiptap/extension-collaboration';
import { editorActions, editorUIState } from '@/state/editor';
import * as Y from 'yjs';

const CollaborationCaret = lazy(() =>
    // @ts-ignore
    import('tiptap-collaboration-caret-plus/dist').then(module => ({
        default: module.CollaborationCaret
    }))
);

const PaginationComponents = lazy(() =>
    // @ts-ignore
    import("tiptap-pagination-plus/dist/").then(module => ({
        default: {
            PaginationPlus: module.PaginationPlus,
            TablePlus: module.TablePlus,
            TableRowPlus: module.TableRowPlus,
            TableCellPlus: module.TableCellPlus,
            TableHeaderPlus: module.TableHeaderPlus,
        }
    }))
);

const EditorAIChatPanel = lazy(() => import('./editor-ai-chat-panel').then(m => ({ default: m.EditorAIChatPanel })));
const AIFab = lazy(() => import('./ai-fab').then(m => ({ default: m.AIFab })));
const EditorControls = lazy(() => import('./editor-controls').then(m => ({ default: m.EditorControls })));
const EditorStatusBar = lazy(() => import('./editor-controls').then(m => ({ default: m.EditorStatusBar })));

// Memoized user configuration
const createUserConfig = () => ({
    id: Math.random(),
    name: `User ${Math.random().toString(36).substr(2, 5)}`,
    color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
});

// Memoized pagination config
const PAGINATION_CONFIG = {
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
};

const DocumentEditor = ({
    documentId,
    hocusPocusHost = 'http://127.0.0.1:1234/',
}: {
    documentId: string,
    hocusPocusHost: string
}) => {
    const [provider, setProvider] = useState<HocuspocusProvider | null>(null);
    const [isProviderReady, setIsProviderReady] = useState(false);
    const [collaborationComponents, setCollaborationComponents] = useState<any>(null);
    const [paginationComponents, setPaginationComponents] = useState<any>(null);
    const uiState = useStore(editorUIState);

    // Memoize user config to prevent recreation
    const userConfig = useMemo(() => createUserConfig(), []);

    // Load collaboration components asynchronously
    useEffect(() => {
        let isMounted = true;

        const loadComponents = async () => {
            try {
                const [collabModule, paginationModule] = await Promise.all([
                    import('tiptap-collaboration-caret-plus/dist'),
                    import("tiptap-pagination-plus/dist/")
                ]);

                if (isMounted) {
                    setCollaborationComponents(collabModule);
                    setPaginationComponents(paginationModule);
                }
            } catch (error) {
                console.error('Failed to load editor components:', error);
            }
        };

        loadComponents();

        return () => {
            isMounted = false;
        };
    }, []);

    // Initialize provider with cleanup
    useEffect(() => {
        let hp: HocuspocusProvider | null = null;
        let isMounted = true;

        const initProvider = async () => {
            try {
                console.log('Initializing WebSocket provider for:', documentId);
                const { HocuspocusProvider } = await import("@hocuspocus/provider");

                if (isMounted) {
                    hp = new HocuspocusProvider({
                        url: hocusPocusHost,
                        name: documentId,
                        document: new Y.Doc(),
                        onSynced: () => {
                            if (isMounted) {
                                setProvider(hp);
                                setIsProviderReady(true);
                            }
                        }
                    });
                }
            } catch (error) {
                console.error('Failed to initialize provider:', error);
            }
        };

        initProvider();

        return () => {
            isMounted = false;
            if (hp) {
                hp.destroy();
            }
        };
    }, [documentId, hocusPocusHost]);

    // Memoize extensions to prevent recreation on every render
    const extensions = useMemo(() => {
        const baseExtensions = [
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
            ListItem,
        ];

        // Add pagination components if loaded
        if (paginationComponents) {
            baseExtensions.push(
                paginationComponents.TablePlus,
                paginationComponents.TableRowPlus,
                paginationComponents.TableCellPlus,
                paginationComponents.TableHeaderPlus,
                paginationComponents.PaginationPlus.configure(PAGINATION_CONFIG)
            );
        }

        // Add collaboration extensions if provider is ready
        if (provider && isProviderReady && collaborationComponents) {
            baseExtensions.push(
                collaborationComponents.CollaborationCaret.configure({
                    provider: provider,
                    user: userConfig,
                }),
                // @ts-ignore
                Collaboration.configure({
                    document: provider.document,
                })
            );
        }

        return baseExtensions.filter(Boolean);
    }, [provider, isProviderReady, collaborationComponents, paginationComponents, userConfig]);

    // Memoize editor props
    const editorProps = useMemo(() => ({
        attributes: {
            class: "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[200px]",
        },
    }), []);

    const editor = useEditor({
        immediatelyRender: false,
        shouldRerenderOnTransaction: true, // Reduced rerendering
        extensions,
        content: {},
        editorProps,
    }, [extensions]); // Only recreate when extensions change

    // Set up editor in nano store when available
    useEffect(() => {
        if (editor) {
            editorActions.setEditor(editor);
        }
        return () => {
            editorActions.setEditor(null);
        };
    }, [editor]);

    // Memoize event handlers
    const handleToggleAIPanel = useCallback(() => {
        editorActions.toggleAIPanel();
    }, []);

    const handleCloseAIPanel = useCallback(() => {
        editorActions.setAIPanelOpen(false);
    }, []);

    return (
        <div className='relative min-h-screen'>
            {/* Editor Controls Toolbar */}
            <Suspense fallback={<div className="h-12 bg-gray-100 animate-pulse" />}>
                <EditorControls />
            </Suspense>

            <div className="max-w-2xl flex-1 mx-auto relative my-4">
                <EditorContent
                    editor={editor}
                    className="w-full bg-white relative"
                    id="editor"
                />
            </div>

            {/* Editor Status Bar */}
            <div className="sticky bottom-0 right-0 w-full">
                <Suspense fallback={<div className="h-8 bg-gray-100 animate-pulse" />}>
                    <EditorStatusBar />
                </Suspense>
            </div>

            {/* AI Floating Action Button */}
            <Suspense fallback={null}>
                <AIFab
                    isOpen={uiState.isAIPanelOpen}
                    onClick={handleToggleAIPanel}
                />
            </Suspense>

            {/* AI Chat Panel */}
            <Suspense fallback={null}>
                <EditorAIChatPanel
                    isOpen={uiState.isAIPanelOpen}
                    onClose={handleCloseAIPanel}
                />
            </Suspense>
        </div>
    );
};

export default DocumentEditor;