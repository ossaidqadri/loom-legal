import { useState, useEffect, useMemo } from "react";
import { useStore } from "@nanostores/react";
import { editorUIState, editorFormatState, paginationConfig } from "@/state/editor";

/**
 * Custom hook to manage editor state efficiently
 * Consolidates multiple state variables and effects into a single hook
 */
export function useEditorState() {
  // Subscribe to pagination config from page settings
  const currentPaginationConfig = useStore(paginationConfig);
  
  // Subscribe to AI panel state for responsive layout
  const editorUI = useStore(editorUIState);
  const isAIPanelOpen = editorUI.isAIPanelOpen;
  
  // Subscribe to editor format state
  const formatState = useStore(editorFormatState);

  // Local state for UI elements that don't need global persistence
  const [selectionRange, setSelectionRange] = useState<{
    from: number;
    to: number;
    text: string;
  } | null>(null);
  
  const [selectionMenuPosition, setSelectionMenuPosition] = useState<{
    x: number;
    y: number;
  }>({ x: 0, y: 0 });
  
  const [showSelectionMenu, setShowSelectionMenu] = useState(false);
  const [signatureMarks, setSignatureMarks] = useState<any[]>([]);

  // Memoize computed values to prevent unnecessary recalculations
  const editorState = useMemo(() => ({
    currentPaginationConfig,
    isAIPanelOpen,
    formatState,
    selectionRange,
    selectionMenuPosition,
    showSelectionMenu,
    signatureMarks,
  }), [
    currentPaginationConfig,
    isAIPanelOpen,
    formatState,
    selectionRange,
    selectionMenuPosition,
    showSelectionMenu,
    signatureMarks,
  ]);

  const editorActions = useMemo(() => ({
    setSelectionRange,
    setSelectionMenuPosition,
    setShowSelectionMenu,
    setSignatureMarks,
  }), []);

  return {
    state: editorState,
    actions: editorActions,
  };
}