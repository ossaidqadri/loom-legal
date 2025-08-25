import { atom } from 'nanostores';
import type { ChatState, Conversation, ChatMessage, NewMessage } from '@/types/Chat';
import mockConversationsData from '@/data/chat/mock-conversations.json';
import aiResponsesData from '@/data/chat/ai-responses.json';
import legalCategoriesData from '@/data/chat/legal-categories.json';
import type { AIResponseData, LegalCategory } from '@/types/Chat';

// Type the imported data
const mockConversations = mockConversationsData as Conversation[];
const aiResponses = aiResponsesData as AIResponseData;
const legalCategories = legalCategoriesData as LegalCategory[];

// Scroll position memory
const scrollPositions = new Map<string, number>();

// Initial state
const initialState: ChatState = {
  currentConversation: null,
  conversations: [],
  isLoading: false,
  isTyping: false,
  inputValue: '',
  isGenerating: false,
  streamingMessage: null,
  error: null,
  retryCount: 0,
};

// Main chat state atom
export const chatState = atom<ChatState>(initialState);

// Load conversations from localStorage on initialization
function loadStoredConversations(): Conversation[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem('lexa-chat-conversations');
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading stored conversations:', error);
  }
  
  return [];
}

// Save conversations to localStorage
function saveConversations(conversations: Conversation[]) {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem('lexa-chat-conversations', JSON.stringify(conversations));
  } catch (error) {
    console.error('Error saving conversations:', error);
  }
}

// Initialize chat with stored conversations
export function initializeChat() {
  const storedConversations = loadStoredConversations();
  chatState.set({
    ...chatState.get(),
    conversations: storedConversations,
  });
}

// Start a new conversation
export function startNewConversation() {
  const newConversation: Conversation = {
    id: `conv-${Date.now()}`,
    title: 'New Legal Query',
    category: 'General',
    messages: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const currentState = chatState.get();
  const updatedConversations = [newConversation, ...currentState.conversations];
  
  chatState.set({
    ...currentState,
    currentConversation: newConversation,
    conversations: updatedConversations,
  });

  saveConversations(updatedConversations);
  
  // Send greeting message
  setTimeout(() => {
    sendAIMessage(getRandomGreeting());
  }, 500);
}

// Load a demo conversation
export function loadDemoConversation(conversationId: string) {
  const demoConversation = mockConversations.find(conv => conv.id === conversationId);
  if (!demoConversation) return;

  const currentState = chatState.get();
  chatState.set({
    ...currentState,
    currentConversation: demoConversation as Conversation,
  });
}

// Send a message from user with AI integration
export async function sendMessage(content: string) {
  const currentState = chatState.get();
  
  if (!currentState.currentConversation) {
    startNewConversation();
    // Wait a bit for the new conversation to be created
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  const userMessage: ChatMessage = {
    id: `msg-${Date.now()}`,
    from: 'user',
    content,
    timestamp: new Date().toISOString(),
  };

  // Add user message
  addMessageToCurrentConversation(userMessage);

  // Update conversation title if it's the first user message
  const conversation = chatState.get().currentConversation;
  if (conversation && conversation.messages.filter(m => m.from === 'user').length === 1) {
    updateConversationTitle(generateTitle(content));
  }

  // Set loading state for AI response
  chatState.set({
    ...chatState.get(),
    isLoading: true,
    isGenerating: true,
    error: null,
  });

  try {
    // Call AI API endpoint
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'user',
            content: content,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to get AI response');
    }

    // Handle streaming response
    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No reader available');
    }

    const decoder = new TextDecoder();
    let aiResponseContent = '';
    
    // Create initial AI message
    const aiMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      from: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
    };
    
    addMessageToCurrentConversation(aiMessage);

    // Process streaming chunks
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') break;
          
          try {
            const parsed = JSON.parse(data);
            if (parsed.choices?.[0]?.delta?.content) {
              aiResponseContent += parsed.choices[0].delta.content;
              
              // Update message in real-time
              const updatedMessage = {
                ...aiMessage,
                content: aiResponseContent,
              };
              updateMessageInCurrentConversation(aiMessage.id, updatedMessage);
              
              // Update streaming state
              chatState.set({
                ...chatState.get(),
                streamingMessage: updatedMessage,
              });
            }
          } catch (e) {
            // Ignore parsing errors for non-JSON chunks
          }
        }
      }
    }

    // Complete the streaming
    chatState.set({
      ...chatState.get(),
      isLoading: false,
      isGenerating: false,
      streamingMessage: null,
    });

  } catch (error) {
    console.error('Error sending message:', error);
    
    // Update error state
    const currentState = chatState.get();
    chatState.set({
      ...currentState,
      isLoading: false,
      isGenerating: false,
      error: 'Failed to get AI response. Please try again.',
      retryCount: (currentState.retryCount || 0) + 1,
    });

    // Show error message in chat
    const errorMessage: ChatMessage = {
      id: `msg-error-${Date.now()}`,
      from: 'assistant',
      content: 'I apologize, but I encountered an error while processing your request. Please try again or check your connection.',
      timestamp: new Date().toISOString(),
    };
    
    addMessageToCurrentConversation(errorMessage);
  }
}

// Send AI message
function sendAIMessage(content: string) {
  const aiMessage: ChatMessage = {
    id: `msg-${Date.now()}`,
    from: 'assistant',
    content,
    timestamp: new Date().toISOString(),
  };

  addMessageToCurrentConversation(aiMessage);
  
  chatState.set({
    ...chatState.get(),
    isTyping: false,
    isGenerating: false,
    streamingMessage: null,
  });
}

// Stream AI message with typing effect
async function streamAIMessage(content: string) {
  const aiMessage: ChatMessage = {
    id: `msg-${Date.now()}`,
    from: 'assistant',
    content: '',
    timestamp: new Date().toISOString(),
  };

  // Set initial streaming state
  chatState.set({
    ...chatState.get(),
    isTyping: false,
    isGenerating: true,
    streamingMessage: aiMessage,
  });

  // Add empty message to conversation
  addMessageToCurrentConversation(aiMessage);

  // Stream the content
  const words = content.split(' ');
  for (let i = 0; i < words.length; i++) {
    const currentState = chatState.get();
    if (!currentState.isGenerating) {
      // Generation was stopped
      break;
    }

    const partialContent = words.slice(0, i + 1).join(' ');
    const updatedMessage = {
      ...aiMessage,
      content: partialContent,
    };

    // Update the message in conversation
    updateMessageInCurrentConversation(aiMessage.id, updatedMessage);
    
    chatState.set({
      ...currentState,
      streamingMessage: updatedMessage,
    });

    // Delay between words (faster than before)
    await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 100));
  }

  // Complete the streaming
  const finalMessage = {
    ...aiMessage,
    content,
  };
  
  updateMessageInCurrentConversation(aiMessage.id, finalMessage);
  
  chatState.set({
    ...chatState.get(),
    isGenerating: false,
    streamingMessage: null,
  });
}

// Add message to current conversation
function addMessageToCurrentConversation(message: ChatMessage) {
  const currentState = chatState.get();
  const { currentConversation, conversations } = currentState;
  
  if (!currentConversation) return;

  const updatedConversation = {
    ...currentConversation,
    messages: [...currentConversation.messages, message],
    updatedAt: new Date().toISOString(),
  };

  const updatedConversations = conversations.map(conv =>
    conv.id === currentConversation.id ? updatedConversation : conv
  );

  chatState.set({
    ...currentState,
    currentConversation: updatedConversation,
    conversations: updatedConversations,
  });

  saveConversations(updatedConversations);
}

// Update conversation title
function updateConversationTitle(title: string) {
  const currentState = chatState.get();
  const { currentConversation, conversations } = currentState;
  
  if (!currentConversation) return;

  const updatedConversation = {
    ...currentConversation,
    title,
    updatedAt: new Date().toISOString(),
  };

  const updatedConversations = conversations.map(conv =>
    conv.id === currentConversation.id ? updatedConversation : conv
  );

  chatState.set({
    ...currentState,
    currentConversation: updatedConversation,
    conversations: updatedConversations,
  });

  saveConversations(updatedConversations);
}

// Generate conversation title from first message
function generateTitle(content: string): string {
  const words = content.split(' ').slice(0, 6);
  return words.join(' ') + (words.length === 6 ? '...' : '');
}

// Get random greeting
function getRandomGreeting(): string {
  const greetings = aiResponses.greetings;
  return greetings[Math.floor(Math.random() * greetings.length)];
}

// Generate AI response based on user input
function generateAIResponse(userMessage: string): string {
  const lowerMessage = userMessage.toLowerCase();
  
  // Check for keywords and generate contextual response
  for (const [keyword, responseData] of Object.entries(aiResponses.keywords)) {
    if (lowerMessage.includes(keyword)) {
      const responses = responseData.responses;
      let response = responses[Math.floor(Math.random() * responses.length)];
      
      if (responseData.followup) {
        response += '\n\n' + responseData.followup;
      }
      
      return response;
    }
  }
  
  // Check legal categories for more specific responses
  for (const category of legalCategories) {
    for (const keyword of category.keywords) {
      if (lowerMessage.includes(keyword.toLowerCase())) {
        return `I can help you with ${category.name.toLowerCase()} matters. ${category.description} What specific aspect would you like assistance with?`;
      }
    }
  }
  
  // Return fallback response
  const fallbacks = aiResponses.fallback;
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}

// Load conversation by ID
export function loadConversation(conversationId: string) {
  const currentState = chatState.get();
  const conversation = currentState.conversations.find(conv => conv.id === conversationId);
  
  if (conversation) {
    chatState.set({
      ...currentState,
      currentConversation: conversation,
    });
  }
}

// Save scroll position for current conversation
export function saveScrollPosition(conversationId: string, scrollTop: number) {
  scrollPositions.set(conversationId, scrollTop);
}

// Get saved scroll position for conversation
export function getSavedScrollPosition(conversationId: string): number {
  return scrollPositions.get(conversationId) || 0;
}

// Clear scroll position memory
export function clearScrollPosition(conversationId: string) {
  scrollPositions.delete(conversationId);
}

// Delete conversation
export function deleteConversation(conversationId: string) {
  const currentState = chatState.get();
  const updatedConversations = currentState.conversations.filter(conv => conv.id !== conversationId);
  
  chatState.set({
    ...currentState,
    conversations: updatedConversations,
    currentConversation: currentState.currentConversation?.id === conversationId 
      ? null 
      : currentState.currentConversation,
  });

  saveConversations(updatedConversations);
}

// Update a specific message in current conversation
function updateMessageInCurrentConversation(messageId: string, updatedMessage: ChatMessage) {
  const currentState = chatState.get();
  const { currentConversation, conversations } = currentState;
  
  if (!currentConversation) return;

  const updatedMessages = currentConversation.messages.map(msg =>
    msg.id === messageId ? updatedMessage : msg
  );

  const updatedConversation = {
    ...currentConversation,
    messages: updatedMessages,
    updatedAt: new Date().toISOString(),
  };

  const updatedConversations = conversations.map(conv =>
    conv.id === currentConversation.id ? updatedConversation : conv
  );

  chatState.set({
    ...currentState,
    currentConversation: updatedConversation,
    conversations: updatedConversations,
  });

  saveConversations(updatedConversations);
}

// Stop generation
export function stopGeneration() {
  chatState.set({
    ...chatState.get(),
    isGenerating: false,
    isTyping: false,
  });
}

// Retry last message
export function retryLastMessage() {
  const currentState = chatState.get();
  const conversation = currentState.currentConversation;
  
  if (!conversation || conversation.messages.length === 0) return;
  
  // Find the last user message
  const lastUserMessage = conversation.messages
    .slice()
    .reverse()
    .find(msg => msg.from === 'user');
    
  if (lastUserMessage) {
    // Remove the last AI response if it was an error
    const lastMessage = conversation.messages[conversation.messages.length - 1];
    if (lastMessage?.from === 'assistant' && lastMessage.id.includes('error')) {
      const updatedMessages = conversation.messages.slice(0, -1);
      const updatedConversation = {
        ...conversation,
        messages: updatedMessages,
      };
      
      const updatedConversations = currentState.conversations.map(conv =>
        conv.id === conversation.id ? updatedConversation : conv
      );
      
      chatState.set({
        ...currentState,
        currentConversation: updatedConversation,
        conversations: updatedConversations,
        error: null,
        retryCount: 0,
      });
      
      saveConversations(updatedConversations);
    }
    
    // Resend the message
    sendMessage(lastUserMessage.content);
  }
}

// Clear error state
export function clearError() {
  chatState.set({
    ...chatState.get(),
    error: null,
    retryCount: 0,
  });
}

// Export conversation as text
export function exportConversation(conversationId: string): string {
  const currentState = chatState.get();
  const conversation = currentState.conversations.find(conv => conv.id === conversationId);
  
  if (!conversation) return '';
  
  const exportText = `# ${conversation.title}\n` +
    `Category: ${conversation.category}\n` +
    `Date: ${new Date(conversation.createdAt || '').toLocaleDateString()}\n\n` +
    conversation.messages.map(msg => {
      const sender = msg.from === 'user' ? 'You' : 'Lexa';
      const timestamp = new Date(msg.timestamp).toLocaleTimeString();
      return `**${sender}** (${timestamp}):\n${msg.content}\n`;
    }).join('\n');
  
  return exportText;
}

// Export conversation as JSON
export function exportConversationJSON(conversationId: string): string {
  const currentState = chatState.get();
  const conversation = currentState.conversations.find(conv => conv.id === conversationId);
  
  if (!conversation) return '';
  
  return JSON.stringify(conversation, null, 2);
}

// Share conversation (copy link to clipboard)
export async function shareConversation(conversationId: string): Promise<boolean> {
  try {
    const url = `${window.location.origin}/chat?share=${conversationId}`;
    await navigator.clipboard.writeText(url);
    console.log('Conversation link copied to clipboard');
    return true;
  } catch (error) {
    console.error('Failed to copy link:', error);
    return false;
  }
}

// Download conversation as file
export function downloadConversation(conversationId: string, format: 'txt' | 'json' = 'txt') {
  const currentState = chatState.get();
  const conversation = currentState.conversations.find(conv => conv.id === conversationId);
  
  if (!conversation) return;
  
  const content = format === 'json' 
    ? exportConversationJSON(conversationId)
    : exportConversation(conversationId);
  
  const blob = new Blob([content], { type: format === 'json' ? 'application/json' : 'text/plain' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `${conversation.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${format}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}