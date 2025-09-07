import { atom } from 'nanostores';
import { nanoid } from 'nanoid';

export type ChatAttachment = {
  name: string;
  size: number;
  type: string;
  isUploading?: boolean;
  hasError?: boolean;
};

export type UploadedFile = {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: Date;
  url?: string;
};

export type ChatMessage = {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  reasoning?: string;
  sources?: Array<{ title: string; url: string }>;
  isThinking?: boolean;
  attachments?: ChatAttachment[];
};

export const $messages = atom<ChatMessage[]>([]);
export const $inputValue = atom<string>('');
export const $isTyping = atom<boolean>(false);
export const $isStreaming = atom<boolean>(false);
export const $uploadedFiles = atom<UploadedFile[]>([]);

// Actions
export const aiChatActions = {
  addMessage: (message: ChatMessage) => {
    $messages.set([...$messages.get(), message]);
  },
  
  updateMessage: (id: string, updates: Partial<ChatMessage>) => {
    $messages.set(
      $messages.get().map(msg => 
        msg.id === id ? { ...msg, ...updates } : msg
      )
    );
  },
  
  setInputValue: (value: string) => {
    $inputValue.set(value);
  },
    
  setIsTyping: (typing: boolean) => {
    $isTyping.set(typing);
  },
  
  setIsStreaming: (streaming: boolean) => {
    $isStreaming.set(streaming);
  },
  
  // setStreamingMessageId: (id: string | null) => {
  //   $streamingMessageId.set(id);
  // },
  
  addUploadedFile: (file: UploadedFile) => {
    $uploadedFiles.set([...$uploadedFiles.get(), file]);
  },

  removeUploadedFile: (fileId: string) => {
    $uploadedFiles.set($uploadedFiles.get().filter(f => f.id !== fileId));
  },

  resetChat: () => {
    $messages.set([]);
    $inputValue.set('');
    $isTyping.set(false);
    $isStreaming.set(false);
    $uploadedFiles.set([]);
  }
};