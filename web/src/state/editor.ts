import { atom, computed } from 'nanostores';
import type { Editor } from '@tiptap/react';

// Editor instance
export const editorInstance = atom<Editor | null>(null);

// AI prompt state
export const aiPromptState = atom({
  isOpen: false,
  prompt: '',
  isLoading: false,
  selectedText: '',
  position: { x: 0, y: 0 }
});

// Collaboration state
export const collaborationState = atom({
  isConnected: false,
  connectedUsers: [] as Array<{ name: string; color: string; id: string }>,
  documentId: ''
});

// Editor UI state
export const editorUIState = atom({
  showToolbar: true,
  currentPage: 1,
  totalPages: 1,
  wordCount: 0,
  characterCount: 0
});

// Computed values
export const isEditorReady = computed(editorInstance, (editor) => editor !== null);
export const canUndo = computed(editorInstance, (editor) => editor?.can().undo() ?? false);
export const canRedo = computed(editorInstance, (editor) => editor?.can().redo() ?? false);
