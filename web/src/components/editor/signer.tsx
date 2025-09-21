import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import Underline from "@tiptap/extension-underline";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import ListItem from "@tiptap/extension-list-item";
import { useState, useEffect, useMemo, lazy, Suspense, useRef, Fragment } from "react";
import { editorActions, editorFormatState, editorUIState } from '@/state/editor';
import * as Y from 'yjs';
import { PaginationPlus } from "tiptap-pagination-plus/dist/PaginationPlus";
import TableCellPlus from "tiptap-pagination-plus/dist/TableCellPlus";
import TableHeaderPlus from "tiptap-pagination-plus/dist/TableHeaderPlus";
import TablePlus from "tiptap-pagination-plus/dist/TablePlus";
import TableRowPlus from "tiptap-pagination-plus/dist/TableRowPlus";
import SignatureCanvas from "react-signature-canvas";
import { Button } from "../ui/button";
import { ArrowUpCircle, RotateCcw, XIcon } from "lucide-react";
import { debounce } from "@repo/shadcn-ui/lib/utils";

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
const yDoc = new Y.Doc();

const DocumentEditor = ({
    documentId,
    hocusPocusHost = 'http://127.0.0.1:1234/',
}: {
    documentId: string,
    hocusPocusHost: string
}) => {
    const sigCanvas = useRef(null);
    const [signActive, setSignActive] = useState(false);

    const [provider, setProvider] = useState<HocuspocusProvider | null>(null);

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
    }, []); // Recreate editor when provider changes
    
    return (
        <div className='relative max-h-[calc(100vh-var(--header-height))] h-[calc(100vh-var(--header-height))] flex flex-col'>
            <div className="max-w-2xl flex-1 w-full mx-auto relative my-4">
                <div className="w-full h-full flex-1 bg-red-500/50 absolute z-2"></div>
                <EditorContent readOnly={true}
                    editor={editor}
                    className="w-full bg-white relative"
                    id="editor"
                />
            </div>
            <div className="z-3 aspect-[4/3] bg-background w-full md:lg:max-w-[40rem] md:lg:w-[50%] sticky flex flex-col bottom-0 md:lg:bottom-4 left-0 md:lg:left-4 rounded-xl shadow sign-window h-[50vh]">
                <div className="p-2 px-4 flex justify-between w-full items-center">
                    <p>Sign Document</p>
                    <div className="flex items-center gap-x-4">
                        <Button disabled={!signActive} className="sm" variant={'outline'}>
                            Place
                        </Button>
                        <Button disabled={!signActive} size="icon" variant={'secondary'}>
                            <RotateCcw/>
                        </Button>
                    </div>
                </div>
                <div className="border h-full border-dashed bg-neutral-200 w-full flex-1">
                    <SignatureCanvas onEnd={() => {
                        setSignActive(true);
                    }} ref={sigCanvas} />
                </div>
            </div>
        </div>
    );
};

export default DocumentEditor;