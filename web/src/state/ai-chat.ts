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
  isStreaming?: boolean;
  attachments?: ChatAttachment[];
};

// export type Model = {
//   id: string;
//   name: string;
// };

// export const models: Model[] = [
//   { id: 'gpt-4o', name: 'GPT-4o' },
//   { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet' },
//   { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro' },
//   { id: 'llama-3.1-70b', name: 'Llama 3.1 70B' },
// ];

// Initial welcome message
const initialMessage: ChatMessage = {
  id: nanoid(),
  content: "👋 Hello! I'm **Lexa AI**, your intelligent assistant. I can help you with:\n\n• **Coding & Development** - Debug code, explain concepts, write functions\n• **Technology Guidance** - Best practices, architecture decisions, tool recommendations\n• **Learning Support** - Break down complex topics, provide examples and tutorials\n• **Problem Solving** - Analyze issues and suggest solutions\n\nWhat would you like to explore today?",
  role: 'assistant',
  timestamp: new Date(),
  sources: [
    { title: "Getting Started with AI Assistance", url: "#" },
    { title: "Development Best Practices", url: "#" }
  ]
};

// Atoms
export const $messages = atom<ChatMessage[]>([]);
export const $inputValue = atom<string>('');
// export const $selectedModel = atom<string>(models[0].id);
export const $isTyping = atom<boolean>(false);
export const $streamingMessageId = atom<string | null>(null);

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
  
  // setSelectedModel: (modelId: string) => {
  //   $selectedModel.set(modelId);
  // },
  
  setIsTyping: (typing: boolean) => {
    $isTyping.set(typing);
  },
  
  setStreamingMessageId: (id: string | null) => {
    $streamingMessageId.set(id);
  },
  
  resetChat: () => {
    $messages.set([initialMessage]);
    $inputValue.set('');
    $isTyping.set(false);
    $streamingMessageId.set(null);
  }
};