import { useChat } from 'ai/react';
import { chatState, addMessageToCurrentConversation, updateConversationTitle } from '@/state/chat';

export function useAIChat() {
  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    error,
    append,
    reload,
    stop,
  } = useChat({
    api: '/api/chat',
    onResponse: (response) => {
      console.log('AI Response received:', response);
    },
    onFinish: (message) => {
      console.log('AI Message finished:', message);
      // Update conversation title if it's the first user message
      const currentState = chatState.get();
      const conversation = currentState.currentConversation;
      if (conversation && conversation.messages.filter(m => m.from === 'user').length === 1) {
        updateConversationTitle(generateTitle(messages[0]?.content || ''));
      }
    },
    onError: (error) => {
      console.error('AI Chat Error:', error);
    },
  });

  return {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    error,
    append,
    reload,
    stop,
  };
}

// Generate conversation title from first message
function generateTitle(content: string): string {
  const words = content.split(' ').slice(0, 6);
  return words.join(' ') + (words.length === 6 ? '...' : '');
}