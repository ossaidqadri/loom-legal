export interface ChatMessage {
  id: string;
  from: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  title: string;
  category: string;
  messages: ChatMessage[];
  createdAt?: string;
  updatedAt?: string;
}

export interface AIResponse {
  responses: string[];
  followup?: string;
}

export interface AIResponseData {
  greetings: string[];
  keywords: Record<string, AIResponse>;
  fallback: string[];
  closing: string[];
}

export interface LegalCategory {
  id: string;
  name: string;
  description: string;
  keywords: string[];
}

export interface ChatState {
  currentConversation: Conversation | null;
  conversations: Conversation[];
  isLoading: boolean;
  isTyping: boolean;
  inputValue: string;
  isGenerating?: boolean;
  streamingMessage?: ChatMessage | null;
  error?: string | null;
  retryCount?: number;
}

export interface NewMessage {
  content: string;
  from: 'user' | 'assistant';
}