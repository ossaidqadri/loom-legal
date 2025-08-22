export interface Message {
  id: string;
  content: string;
  from: 'user' | 'assistant';
  timestamp: Date;
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  project?: string;
  matter?: string;
}