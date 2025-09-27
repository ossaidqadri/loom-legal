import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import Underline from "@tiptap/extension-underline";
import { FontSize, TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import ListItem from "@tiptap/extension-list-item";
import { useEffect, useMemo, lazy, Suspense, useRef, Fragment, useState, useCallback } from "react";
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
import { DocumentHeader } from "./document-header";
import { CollaborationAvatars } from "./collaboration-avatars";
import { EditableTitle } from "./editable-title";
import { PageSetup } from "./page-setup";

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
    // Create YJS document per component instance to prevent memory leaks
    const yDocRef = useRef<Y.Doc | null>(null);
    if (!yDocRef.current) {
        yDocRef.current = new Y.Doc();
    }
    const [provider, setProvider] = useState<HocuspocusProvider | null>(null);
    const [documentData, setDocumentData] = useState<Document | null>(null);
    const [isLoadingDocument, setIsLoadingDocument] = useState(true);
    const [documentError, setDocumentError] = useState<string | null>(null);

    // Subscribe to AI panel state for responsive layout
    const editorUI = useStore(editorUIState);
    const isAIPanelOpen = editorUI.isAIPanelOpen;

    const { user: currentUser } = useStore($auth);
    const { getDocument } = useCloudStore();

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
                    document: yDocRef.current,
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
                try {
                    // Update state before destroying to avoid React warnings
                    editorUIState.set({ ...editorUIState.get(), isConnected: false });
                    hp.destroy();
                } catch (error) {
                    debugError('Error destroying provider:', error);
                } finally {
                    setProvider(null);
                }
            }
        };
    }, [documentId, hocusPocusHost]);

    // Load document from CloudStore
    useEffect(() => {
        if (!documentId || !getDocument) return;

        const loadDocument = async () => {
            setIsLoadingDocument(true);
            try {
                const doc = await getDocument(documentId);
                if (doc) {
                    setDocumentData(doc);
                } else {
                    setDocumentError('Document not found');
                }
            } catch (error) {
                setDocumentError('Failed to load document');
            } finally {
                setIsLoadingDocument(false);
            }
        };

        loadDocument();
    }, [documentId, getDocument]);

    // Memoize editor props
    const editorProps = useMemo(() => ({
        attributes: {
            class: "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[200px]",
        },
    }), []);

    const editor = useEditor({
        immediatelyRender: false,
        shouldRerenderOnTransaction: false,
        autofocus: "start",
        enableInputRules: false,
        enablePasteRules: false,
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
                document: yDocRef.current,
            }),
        ],
        onSelectionUpdate: debounce(({ editor }) => {
            const { view, state } = editor;
            const { from, to } = view.state.selection;
            // Only get selected text if there's actually a selection
            if (from !== to) {
                const selectedText = state.doc.textBetween(from, to, '');
                if (selectedText.trim()) {
                    editorActions.setSelectedText(selectedText);
                }
            } else {
                // Clear selection if no text selected
                editorActions.setSelectedText('');
            }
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
    }, [provider?.isAttached]); // Only recreate when provider changes, not documentData

    // Initialize CloudStore saver
    const { saveStatus, lastSaved, forceSave, errorMessage } = useCloudStoreSaver(
        editor,
        documentId,
        documentData
    );

    // Memoize title change handler
    const handleTitleChange = useCallback((newTitle: string) => {
        setDocumentData(prev => prev ? { ...prev, title: newTitle } : null);
    }, []);

    // Handle template selection
    const handleTemplateSelect = useCallback((templateContent: string, templateTitle: string) => {
        if (editor) {
            editor.commands.setContent(templateContent);
            debug('Template content applied to editor:', templateTitle);
        }
    }, [editor]);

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

    // Cleanup YJS document on unmount
    useEffect(() => {
        return () => {
            if (yDocRef.current) {
                yDocRef.current.destroy();
                yDocRef.current = null;
            }
        };
    }, []);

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

    if (documentError || !documentData) {
        return (
            <div className="flex items-center justify-center h-full">
                <p className="text-muted-foreground">{documentError || 'Document not found'}</p>
            </div>
        );
    }

    return (
        <Fragment>
            {/* Editor Toolbar */}
            <div className="sticky top-0 z-[10] bg-background/10 backdrop-blur-sm shadow-sm">
                <div
                    className={cn(
                        "transition-all duration-300 ease-in-out",
                        isAIPanelOpen ? "mr-80" : "mr-0"
                    )}
                >
                    <div className="flex items-center w-full px-4 py-2">
                        <div className="flex items-center gap-2">
                            <EditableTitle
                                title={documentData.title}
                                onTitleChange={handleTitleChange}
                                documentId={documentData._id}
                                onTemplateSelect={handleTemplateSelect}
                            />
                        </div>

                        <div className="flex-1">
                            <Suspense fallback={<div className="h-12 bg-neutral-200 animate-pulse" />}>
                                <EditorControls />
                            </Suspense>

                        </div>

                        <div className="flex items-center gap-2">
                            {/* Save Status Indicator */}
                            <div className="flex items-center gap-2 text-sm">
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

                            <DocumentHeader
                                document={documentData}
                                provider={provider}
                                currentUser={currentUser}
                                onTitleChange={handleTitleChange}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Document Content Area */}
            <div
                className={cn(
                    "flex-1 overflow-y-auto p-8",
                    isAIPanelOpen ? "mr-80" : "mr-0"
                )}
            >
                <div className="max-w-4xl mx-auto">
                    <EditorContent
                        editor={editor}
                        className="w-full bg-white"
                    />
                </div>
            </div>

            {/* Status Bar */}
            <div
                className={cn(
                    "sticky bottom-0 bg-background/10 backdrop-blur-sm border-t",
                    isAIPanelOpen ? "mr-80" : "mr-0"
                )}
            >
                <Suspense fallback={<div className="h-8 bg-neutral-100 animate-pulse" />}>
                    <EditorStatusBar />
                </Suspense>
            </div>

            {/* AI Components */}
            <Suspense fallback={null}>
                <AIFab />
            </Suspense>
            <Suspense fallback={null}>
                <EditorAIChatPanel />
            </Suspense>

            {/* Collaboration Avatars */}
            <CollaborationAvatars provider={provider} />
        </Fragment>
    );
};

export default DocumentEditor;