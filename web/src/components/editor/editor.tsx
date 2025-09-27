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
import { $auth } from "@/state/auth";
import { useCloudStore } from "@/hooks/use-cloudstore";
import { useCloudStoreSaver } from "@/hooks/use-cloudstore-saver";
import type { Document } from '@shared-types';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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

// Debug flag - set to true for development debugging
const DEBUG = false;
const debug = (...args: any[]) => DEBUG && console.log('[Editor]', ...args);
const debugError = (...args: any[]) => DEBUG && console.error('[Editor]', ...args);

const DocumentEditor = ({
    documentId,
    hocusPocusHost = 'http://localhost:1234/',
}: {
    documentId: string,
    hocusPocusHost: string
}) => {
    const [provider, setProvider] = useState<HocuspocusProvider | null>(null);
    const [documentData, setDocumentData] = useState<Document | null>(null);
    const [isLoadingDocument, setIsLoadingDocument] = useState(true);
    const [documentError, setDocumentError] = useState<string | null>(null);

    // Subscribe to AI panel state for responsive layout
    const isAIPanelOpen = useStore(computed(editorUIState, (state) => state.isAIPanelOpen));

    const { user: currentUser } = useStore($auth);
    const { getDocument, createDocument } = useCloudStore();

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
                        debug('Provider connected');
                    },
                    onDisconnect: () => {
                        if (!mounted) return;
                        editorUIState.set({ ...editorUIState.get(), isConnected: false });
                    },
                    document: yDoc,
                    onSynced: () => {
                        if (!mounted) return;
                        editorUIState.set({ ...editorUIState.get(), isConnected: true });
                        debug('Provider synced');
                    }
                });
            } catch (error) {
                debugError('Failed to initialize provider:', error);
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

    // Load document from CloudStore
    useEffect(() => {
        if (!documentId) {
            debug('No documentId provided');
            return;
        }

        const loadDocument = async () => {
            try {
                setIsLoadingDocument(true);
                setDocumentError(null);


                debug('Loading document with ID:', documentId);
                debug('CloudStore available:', !!getDocument);
                debug('Current user:', currentUser);

                // Check if CloudStore is available
                if (!getDocument) {
                    throw new Error('CloudStore not available - user may not be authenticated');
                }

                const doc = await getDocument(documentId);
                debug('CloudStore getDocument result:', doc);

                if (doc) {
                    setDocumentData(doc);
                    debug('Document loaded successfully');
                } else {
                    // Document not found - try to create a new one with this ID
                    debug('Document not found, attempting to create new document with ID:', documentId);

                    try {
                        // Create a new document with the provided ID
                        const newDocId = await createDocument({
                            title: 'Untitled Document',
                            initialContent: { type: 'doc', content: [] }
                        });

                        if (newDocId) {
                            // If creation succeeded but ID is different, that's expected
                            debug('New document created with ID:', newDocId);
                            // Try to load the document we just created
                            const newDoc = await getDocument(newDocId);
                            if (newDoc) {
                                setDocumentData(newDoc);
                                debug('New document loaded');
                            } else {
                                throw new Error('Failed to load newly created document');
                            }
                        } else {
                            throw new Error('Failed to create new document');
                        }
                    } catch (createError) {
                        debugError('Failed to create new document:', createError);
                        setDocumentError(`Document "${documentId}" not found and failed to create new document: ${createError instanceof Error ? createError.message : 'Unknown error'}`);
                    }
                }
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Failed to load document';
                setDocumentError(errorMessage);
                debugError('Failed to load document:', error);
                debugError('Error details:', { documentId, hasGetDocument: !!getDocument, currentUser: currentUser?.id, error });
            } finally {
                setIsLoadingDocument(false);
            }
        };

        loadDocument();
    }, [documentId, getDocument, currentUser]);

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
            debug('Editor created with extensions:', editor.extensionManager.extensions.map(e => e.name));

            // Load initial content from document when editor is created
            if (documentData?.pages?.[0]?.content) {
                editor.commands.setContent(documentData.pages[0].content);
                debug('Initial content loaded into editor');
            }
        },
        content: documentData?.pages?.[0]?.content || {},
        editorProps,
    }, [provider?.isAttached, documentData]); // Recreate editor when provider or documentData changes

    // Initialize CloudStore saver
    const { saveStatus, lastSaved, forceSave, errorMessage } = useCloudStoreSaver(
        editor,
        documentId,
        documentData
    );

    // Add keyboard shortcut for manual save (Ctrl+S)
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key === 's') {
                event.preventDefault();
                forceSave();
                debug('Manual save triggered via Ctrl+S');
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [forceSave]);
    // Show loading state while document is loading
    if (isLoadingDocument) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading document...</p>
                </div>
            </div>
        );
    }

    // Show error state if document failed to load
    if (documentError) {
        return (
            <div className="flex items-center justify-center h-full p-8">
                <div className="text-center max-w-md">
                    <div className="mb-4">
                        <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-destructive text-2xl">⚠</span>
                        </div>
                        <h3 className="text-lg font-semibold text-destructive mb-2">Failed to load document</h3>
                        <p className="text-muted-foreground text-sm mb-4">{documentError}</p>
                        <div className="text-xs text-muted-foreground space-y-1">
                            <p>Document ID: {documentId}</p>
                            <p>CloudStore available: {getDocument ? 'Yes' : 'No'}</p>
                            <p>User authenticated: {currentUser ? 'Yes' : 'No'}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    // Don't render editor until document is loaded
    if (!documentData) {
        return (
            <div className="flex items-center justify-center h-full">
                <p className="text-muted-foreground">Document not found</p>
            </div>
        );
    }

    return (
        <Fragment>
            {/* Editor Controls Toolbar - Position fixed to handle sidebar properly */}
            <div className="sticky top-0 z-[10] bg-background/10 backdrop-blur-sm shadow-sm">
                <div
                    className={cn(
                        "transition-all duration-300 ease-in-out flex items-center justify-between",
                        isAIPanelOpen ? "mr-80" : "mr-0"
                    )}
                >
                    <Suspense fallback={<div className="h-12 bg-neutral-200 animate-pulse flex-1" />}>
                        <EditorControls />
                    </Suspense>

                    {/* Save Status Indicator */}
                    <div className="flex items-center gap-2 px-4 py-2 text-sm">
                        {saveStatus === 'saving' && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                                <span>Saving...</span>
                            </div>
                        )}
                        {saveStatus === 'saved' && (
                            <div className="flex items-center gap-2 text-green-600">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <span>Saved</span>
                                {lastSaved && (
                                    <span className="text-xs text-muted-foreground ml-2 whitespace-nowrap">
                                        {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                )}
                            </div>
                        )}
                        {saveStatus !== 'saving' && saveStatus !== 'saved' && lastSaved && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <span className="text-xs whitespace-nowrap">
                                    Last saved: {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        )}
                        {saveStatus === 'error' && (
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <div className="flex items-center gap-2 text-destructive cursor-help">
                                            <div className="w-2 h-2 bg-destructive rounded-full"></div>
                                            <span>Save failed</span>
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>{errorMessage || 'Unknown error occurred'}</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        )}
                    </div>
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