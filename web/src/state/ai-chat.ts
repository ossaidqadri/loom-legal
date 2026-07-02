import { atom } from "nanostores";

export type UploadedFile = {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: Date;
  url?: string;
};

export const $inputValue = atom<string>("");
export const $isTyping = atom<boolean>(false);
export const $isStreaming = atom<boolean>(false);
export const $uploadedFiles = atom<UploadedFile[]>([]);
export const $isRightSidebarOpen = atom<boolean>(false);

// Chat state atoms
export const $currentChatId = atom<string | null>(null);
export const $currentAssistantMessageId = atom<string | null>(null);
export const $isLoadingChat = atom<boolean>(false);

// Actions
export const aiChatActions = {
  setInputValue: (value: string) => {
    $inputValue.set(value);
  },

  setIsTyping: (typing: boolean) => {
    $isTyping.set(typing);
  },

  setIsStreaming: (streaming: boolean) => {
    $isStreaming.set(streaming);
  },

  addUploadedFile: (file: UploadedFile) => {
    const currentFiles = $uploadedFiles.get();
    $uploadedFiles.set([...currentFiles, file]);
  },

  removeUploadedFile: (fileId: string) => {
    const currentFiles = $uploadedFiles.get();
    const newFiles = currentFiles.filter((f) => f.id !== fileId);
    $uploadedFiles.set(newFiles);
  },

  addMultipleFiles: (files: UploadedFile[]) => {
    const currentFiles = $uploadedFiles.get();
    $uploadedFiles.set([...currentFiles, ...files]);
  },

  setCurrentChatId: (id: string | null) => {
    $currentChatId.set(id);
  },

  setCurrentAssistantMessageId: (id: string | null) => {
    $currentAssistantMessageId.set(id);
  },

  setIsLoadingChat: (loading: boolean) => {
    $isLoadingChat.set(loading);
  },

  resetChatState: () => {
    $inputValue.set("");
    $isTyping.set(false);
    $isStreaming.set(false);
    $uploadedFiles.set([]);
    $currentAssistantMessageId.set(null);
  },

  toggleRightSidebar: () => {
    $isRightSidebarOpen.set(!$isRightSidebarOpen.get());
  },

  setRightSidebarOpen: (open: boolean) => {
    $isRightSidebarOpen.set(open);
  },
};
