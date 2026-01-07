import type { Editor } from "@tiptap/react";
import { atom, computed } from "nanostores";
import { debounce } from "../lib/utils";
import { generatePaginationConfig } from "../lib/page-config";
import type { PageSettings } from "../lib/page-config";

// Editor instance
export const editorInstance = atom<Editor | null>(null);
export const $pageSettingsDialogOpen = atom<boolean>(false);

// AI prompt state
export const aiPromptState = atom({
  isOpen: false,
  prompt: "",
  isLoading: false,
  selectedText: "",
  position: { x: 0, y: 0 },
});

// Collaboration state
export const collaborationState = atom({
  isConnected: false,
  connectedUsers: [] as Array<{ name: string; color: string; id: string }>,
  documentId: "",
});

// Page settings state
export const pageSettingsState = atom({
  pageSize: "letter",
  orientation: "portrait",
  marginTop: 1,
  marginBottom: 1,
  marginLeft: 1,
  marginRight: 1,
  customWidth: 8.5,
  customHeight: 11,
});

// Editor UI state
export const editorUIState = atom({
  selectedText: "",
  isConnected: false,
  showToolbar: true,
  currentPage: 1,
  totalPages: 1,
  wordCount: 0,
  characterCount: 0,
  isAIPanelOpen: false,
  isAIBarOpen: false,
  showTableControls: false,
  isCommentsSidebarOpen: false,
  isSignatureSidebarOpen: false,
  isSignaturePlacementMode: false,
  selectedSignerEmail: null as string | null,
  selectedSignatureType: "signature" as "signature" | "initial",
  showSafeAreaOverlay: true,
  aiProcessing: null as "analyzing" | "explaining" | "summarizing" | null,
  saveStatus: "idle" as "idle" | "saving" | "saved" | "error",
  lastSaved: null as Date | null,
  saveErrorMessage: null as string | null,
  hasUnsavedChanges: false,
});

// Editor format state for toolbar buttons
export const editorFormatState = atom({
  isBold: false,
  isItalic: false,
  isUnderline: false,
  isStrikethrough: false,
  isCode: false,
  isBulletList: false,
  isOrderedList: false,
  isBlockquote: false,
  isHeading1: false,
  isHeading2: false,
  isTable: false,
  isAlignLeft: false,
  isAlignCenter: false,
  isAlignRight: false,
  isAlignJustify: false,
});

// Computed values
export const isEditorReady = computed(
  editorInstance,
  (editor) => editor !== null,
);
export const canUndo = computed(editorInstance, (editor) => {
  if (!editor || !editor.can) return false;
  try {
    return editor.can().undo();
  } catch {
    return false;
  }
});
export const canRedo = computed(editorInstance, (editor) => {
  if (!editor || !editor.can) return false;
  try {
    return editor.can().redo();
  } catch {
    return false;
  }
});

// Computed pagination config from page settings
// Use top/bottom margins as header/footer heights for proper space allocation
export const paginationConfig = computed(pageSettingsState, (settings) => {
  const pageSettings: PageSettings = {
    pageSize: settings.pageSize as any,
    orientation: settings.orientation as any,
    margins: {
      top: settings.marginTop,
      right: settings.marginRight,
      bottom: settings.marginBottom,
      left: settings.marginLeft,
    },
    customDimensions:
      settings.pageSize === "custom"
        ? { width: settings.customWidth, height: settings.customHeight }
        : undefined,
  };

  // Convert margins to pixels for header/footer heights
  const headerHeightPx = Math.round(settings.marginTop * 96); // 96 DPI
  const footerHeightPx = Math.round(settings.marginBottom * 96);

  const config = generatePaginationConfig(pageSettings, {
    pageGap: 20,
    pageBreakBackground: "var(--secondary)",
    headerHeight: headerHeightPx, // Use top margin as header height
    footerHeight: footerHeightPx, // Use bottom margin as footer height
  });

  // Zero out left/right margins to avoid side overlays, keep top/bottom for header/footer
  return {
    ...config,
    marginLeft: 0,
    marginRight: 0,
    marginTop: 0, // Header takes the space via pageHeaderHeight
    marginBottom: 0, // Footer takes the space via pageFooterHeight
  };
});

// Actions
export const editorActions = {
  // Editor management
  setEditor: (editor: Editor | null) => {
    editorInstance.set(editor);
    if (editor && !editor.isDestroyed) {
      // Wait for editor to be fully initialized before setting up listeners
      // Set up event listeners for format state updates
      editor.on(
        "transaction",
        debounce(() => {
          editorActions.updateFormatState();
          editorActions.updateCounts();
        }, 200),
      );
      // Initial state update
      editorActions.updateFormatState();
      editorActions.updateCounts();
    }
  },

  updateFormatState: () => {
    const editor = editorInstance.get();
    if (!editor || editor.isDestroyed || !editor.isActive) return;

    try {
      editorFormatState.set({
        isBold: editor.isActive("bold"),
        isItalic: editor.isActive("italic"),
        isUnderline: editor.isActive("underline"),
        isStrikethrough: editor.isActive("strike"),
        isCode: editor.isActive("code"),
        isBulletList: editor.isActive("bulletList"),
        isOrderedList: editor.isActive("orderedList"),
        isBlockquote: editor.isActive("blockquote"),
        isHeading1: editor.isActive("heading", { level: 1 }),
        isHeading2: editor.isActive("heading", { level: 2 }),
        isTable: editor.isActive("table"),
        isAlignLeft: editor.isActive({ textAlign: "left" }),
        isAlignCenter: editor.isActive({ textAlign: "center" }),
        isAlignRight: editor.isActive({ textAlign: "right" }),
        isAlignJustify: editor.isActive({ textAlign: "justify" }),
      });

      // Update table controls visibility
      const currentUI = editorUIState.get();
      editorUIState.set({
        ...currentUI,
        showTableControls: editor.isActive("table"),
      });
    } catch (error) {
      console.warn("Error updating format state:", error);
    }
  },

  updateCounts: () => {
    const editor = editorInstance.get();
    if (!editor || editor.isDestroyed || !editor.getText) return;

    try {
      const text = editor.getText();
      const wordCount = text
        .split(/\s+/)
        .filter((word) => word.length > 0).length;
      const characterCount = text.length;

      const currentUI = editorUIState.get();
      editorUIState.set({
        ...currentUI,
        wordCount,
        characterCount,
      });
    } catch (error) {
      console.warn("Error updating counts:", error);
    }
  },
  setSelectedText: (text: string) => {
    const currentUI = editorUIState.get();
    editorUIState.set({ ...currentUI, selectedText: text });
  },
  setAIBarOpen: (isOpen: boolean) => {
    const currentUI = editorUIState.get();
    editorUIState.set({
      ...currentUI,
      isAIBarOpen: isOpen,
      isAIPanelOpen: false,
    });
  },

  // AI Panel management
  setAIPanelOpen: (isOpen: boolean) => {
    const currentUI = editorUIState.get();
    editorUIState.set({
      ...currentUI,
      isAIPanelOpen: isOpen,
      isAIBarOpen: false,
      isCommentsSidebarOpen: isOpen ? false : currentUI.isCommentsSidebarOpen,
    });
  },

  toggleAIPanel: () => {
    const currentUI = editorUIState.get();
    editorActions.setAIPanelOpen(!currentUI.isAIPanelOpen);
  },

  // Editor commands
  toggleBold: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().toggleBold().run();
  },

  toggleItalic: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().toggleItalic().run();
  },

  toggleUnderline: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().toggleUnderline().run();
  },

  toggleStrikethrough: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().toggleStrike().run();
  },

  toggleCode: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().toggleCode().run();
  },

  toggleBulletList: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().toggleBulletList().run();
  },

  toggleOrderedList: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().toggleOrderedList().run();
  },

  toggleBlockquote: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().toggleBlockquote().run();
  },

  toggleHeading1: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().toggleHeading({ level: 1 }).run();
  },

  toggleHeading2: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().toggleHeading({ level: 2 }).run();
  },

  setParagraph: () => {
    const editor = editorInstance.get();
    if (!editor) return;

    // Get current font family before changing node type
    const attrs = editor.getAttributes("textStyle");
    const fontFamily = attrs.fontFamily;

    // Apply typography change and reapply font family in a single chain
    const chain = editor.chain().focus().setParagraph();
    if (fontFamily) {
      chain.setFontFamily(fontFamily);
    }
    chain.run();
  },

  setHeading1: () => {
    const editor = editorInstance.get();
    if (!editor) return;

    // Get current font family before changing node type
    const attrs = editor.getAttributes("textStyle");
    const fontFamily = attrs.fontFamily;

    // Apply typography change and reapply font family in a single chain
    const chain = editor.chain().focus().setHeading({ level: 1 });
    if (fontFamily) {
      chain.setFontFamily(fontFamily);
    }
    chain.run();
  },

  setHeading2: () => {
    const editor = editorInstance.get();
    if (!editor) return;

    // Get current font family before changing node type
    const attrs = editor.getAttributes("textStyle");
    const fontFamily = attrs.fontFamily;

    // Apply typography change and reapply font family in a single chain
    const chain = editor.chain().focus().setHeading({ level: 2 });
    if (fontFamily) {
      chain.setFontFamily(fontFamily);
    }
    chain.run();
  },

  setHeading3: () => {
    const editor = editorInstance.get();
    if (!editor) return;

    // Get current font family before changing node type
    const attrs = editor.getAttributes("textStyle");
    const fontFamily = attrs.fontFamily;

    // Apply typography change and reapply font family in a single chain
    const chain = editor.chain().focus().setHeading({ level: 3 });
    if (fontFamily) {
      chain.setFontFamily(fontFamily);
    }
    chain.run();
  },

  setHeading4: () => {
    const editor = editorInstance.get();
    if (!editor) return;

    // Get current font family before changing node type
    const attrs = editor.getAttributes("textStyle");
    const fontFamily = attrs.fontFamily;

    // Apply typography change and reapply font family in a single chain
    const chain = editor.chain().focus().setHeading({ level: 4 });
    if (fontFamily) {
      chain.setFontFamily(fontFamily);
    }
    chain.run();
  },

  setHeading5: () => {
    const editor = editorInstance.get();
    if (!editor) return;

    // Get current font family before changing node type
    const attrs = editor.getAttributes("textStyle");
    const fontFamily = attrs.fontFamily;

    // Apply typography change and reapply font family in a single chain
    const chain = editor.chain().focus().setHeading({ level: 5 });
    if (fontFamily) {
      chain.setFontFamily(fontFamily);
    }
    chain.run();
  },

  setHeading6: () => {
    const editor = editorInstance.get();
    if (!editor) return;

    // Get current font family before changing node type
    const attrs = editor.getAttributes("textStyle");
    const fontFamily = attrs.fontFamily;

    // Apply typography change and reapply font family in a single chain
    const chain = editor.chain().focus().setHeading({ level: 6 });
    if (fontFamily) {
      chain.setFontFamily(fontFamily);
    }
    chain.run();
  },

  setSubtitle: () => {
    const editor = editorInstance.get();
    if (!editor) return;

    // Get current font family before changing node type
    const attrs = editor.getAttributes("textStyle");
    const fontFamily = attrs.fontFamily;

    // Apply typography change and reapply font family in a single chain
    const chain = editor.chain().focus().setHeading({ level: 2, class: "subtitle" });
    if (fontFamily) {
      chain.setFontFamily(fontFamily);
    }
    chain.run();
  },

  // Text alignment
  setTextAlign: (alignment: "left" | "center" | "right" | "justify") => {
    const editor = editorInstance.get();
    editor?.chain().focus().setTextAlign(alignment).run();
  },

  undo: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().undo().run();
  },

  redo: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().redo().run();
  },

  // Table commands
  insertTable: () => {
    const editor = editorInstance.get();
    editor
      ?.chain()
      .focus()
      .insertTable({ rows: 3, cols: 4, withHeaderRow: true })
      .run();
  },

  addColumnBefore: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().addColumnBefore().run();
  },

  addColumnAfter: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().addColumnAfter().run();
  },

  addRowBefore: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().addRowBefore().run();
  },

  addRowAfter: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().addRowAfter().run();
  },

  deleteTable: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().deleteTable().run();
  },

  // Page settings
  updatePageSettings: (settings: Partial<typeof pageSettingsState.value>) => {
    const current = pageSettingsState.get();
    pageSettingsState.set({
      ...current,
      ...settings,
    });
  },

  // Comments sidebar
  setCommentsSidebarOpen: (isOpen: boolean) => {
    const current = editorUIState.get();
    editorUIState.set({
      ...current,
      isCommentsSidebarOpen: isOpen,
      isAIPanelOpen: isOpen ? false : current.isAIPanelOpen,
    });
  },

  // Signature sidebar
  setSignatureSidebarOpen: (isOpen: boolean) => {
    const current = editorUIState.get();
    editorUIState.set({
      ...current,
      isSignatureSidebarOpen: isOpen,
      // When closing the sidebar, also disable placement mode to avoid leaving editor in signing state
      isSignaturePlacementMode: isOpen
        ? current.isSignaturePlacementMode
        : false,
    });
  },

  // Signature placement mode
  setSignaturePlacementMode: (isActive: boolean) => {
    const current = editorUIState.get();
    editorUIState.set({
      ...current,
      isSignaturePlacementMode: isActive,
    });
  },

  // Selected signer email
  setSelectedSignerEmail: (email: string | null) => {
    const current = editorUIState.get();
    editorUIState.set({
      ...current,
      selectedSignerEmail: email,
    });
  },

  // Selected signature type
  setSelectedSignatureType: (type: "signature" | "initial") => {
    const current = editorUIState.get();
    editorUIState.set({
      ...current,
      selectedSignatureType: type,
    });
  },

  // Toggle safe area overlay visibility
  toggleSafeAreaOverlay: () => {
    const current = editorUIState.get();
    editorUIState.set({
      ...current,
      showSafeAreaOverlay: !current.showSafeAreaOverlay,
    });
  },

  // Save status management
  setSaveStatus: (
    status: "idle" | "saving" | "saved" | "error",
    lastSaved?: Date | null,
    errorMessage?: string | null,
  ) => {
    const current = editorUIState.get();
    editorUIState.set({
      ...current,
      saveStatus: status,
      lastSaved: lastSaved !== undefined ? lastSaved : current.lastSaved,
      saveErrorMessage:
        errorMessage !== undefined ? errorMessage : current.saveErrorMessage,
    });
  },

  // Signature mark operations
  insertSignatureMark: (attributes: {
    id: string;
    type: "signature" | "initial";
    label?: string;
    assignedTo: { email: string; name?: string };
    status: "pending" | "signed";
    signature?: {
      id: string;
      dataUrl: string;
      signedBy: { userId: string; email: string; name: string };
      signedAt: string;
    };
  }) => {
    const editor = editorInstance.get();
    if (editor && !editor.isDestroyed) {
      editor.commands.insertSignatureMark(attributes);
    }
  },

  updateSignatureMark: (
    id: string,
    updates: Partial<{
      status: "pending" | "signed";
      signature: {
        id: string;
        dataUrl: string;
        signedBy: { userId: string; email: string; name: string };
        signedAt: string;
      };
    }>,
  ) => {
    const editor = editorInstance.get();
    if (editor && !editor.isDestroyed) {
      editor.commands.updateSignatureMark(id, updates);
    }
  },

  removeSignatureMark: (id: string) => {
    const editor = editorInstance.get();
    if (editor && !editor.isDestroyed) {
      editor.commands.removeSignatureMark(id);
    }
  },

  // Insert signature at cursor position (legacy support)
  insertSignature: (attributes: {
    signatureId: string;
    type: "signature" | "initial";
    dataUrl: string;
  }) => {
    const editor = editorInstance.get();
    if (editor && !editor.isDestroyed) {
      editor.commands.setSignature(attributes);
    }
  },

  // Text color
  setColor: (color: string) => {
    const editor = editorInstance.get();
    editor?.chain().focus().setColor(color).run();
  },

  unsetColor: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().unsetColor().run();
  },

  // Page breaks
  insertPageBreak: () => {
    const editor = editorInstance.get();
    editor?.chain().focus().setPageBreak().run();
  },

  // Table of Contents
  insertTableOfContents: () => {
    const editor = editorInstance.get();
    if (editor) {
      editor.chain().focus().insertTableOfContents().run();
    }
  },

  // Unsaved changes tracking
  markAsChanged: () => {
    const current = editorUIState.get();
    if (!current.hasUnsavedChanges && current.saveStatus !== "saving") {
      editorUIState.set({
        ...current,
        hasUnsavedChanges: true,
      });
    }
  },

  markAsSaved: () => {
    const current = editorUIState.get();
    editorUIState.set({
      ...current,
      hasUnsavedChanges: false,
      saveStatus: "saved",
      lastSaved: new Date(),
    });
  },

  saveFailed: () => {
    const current = editorUIState.get();
    editorUIState.set({
      ...current,
      saveStatus: "error",
      hasUnsavedChanges: true, // Keep unsaved changes flag since save failed
    });
  },
};
