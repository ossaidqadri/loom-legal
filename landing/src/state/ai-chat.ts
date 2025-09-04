import { atom } from 'nanostores';
import { nanoid } from 'nanoid';

export type ChatAttachment = {
  name: string;
  size: number;
  type: string;
  isUploading?: boolean;
  hasError?: boolean;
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
  
  resetChat: () => {
    $messages.set([]);
    $inputValue.set('');
    $isTyping.set(false);
    $isStreaming(false);s
    // $streamingMessageId.set(null);
  }
};