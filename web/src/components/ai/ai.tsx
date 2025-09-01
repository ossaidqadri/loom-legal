'use client';
import { useStore } from '@nanostores/react';
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from '@/components/ui/shadcn-io/ai/conversation';
import { Loader } from '@/components/ui/shadcn-io/ai/loader';
import { Message, MessageAvatar, MessageContent } from '@/components/ui/shadcn-io/ai/message';
import {
  PromptInput,
  PromptInputButton,
  PromptInputModelSelect,
  PromptInputModelSelectContent,
  PromptInputModelSelectItem,
  PromptInputModelSelectTrigger,
  PromptInputModelSelectValue,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from '@/components/ui/shadcn-io/ai/prompt-input';
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from '@/components/ui/shadcn-io/ai/reasoning';
import { Source, Sources, SourcesContent, SourcesTrigger } from '@/components/ui/shadcn-io/ai/source';
import { MessageItem } from './message-item';
import { cn } from '@/lib/utils';
import { nanoid } from 'nanoid';
import { type FormEventHandler, useCallback, useEffect, useRef } from 'react';
import {
  $messages,
  $inputValue,
  $selectedModel,
  $isTyping,
  $streamingMessageId,
  aiChatActions,
  models,
  type ChatMessage
} from '@/state/ai-chat';
import { aiChatAPI } from '@/services/ai-chat-api';
import { API_CONFIG } from '@/lib/api-config';
import { Sparkles, Paperclip } from 'lucide-react';
const AI = () => {
  const messages = useStore($messages);
  const inputValue = useStore($inputValue);
  const selectedModel = useStore($selectedModel);
  const isTyping = useStore($isTyping);
  const streamingMessageId = useStore($streamingMessageId);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize AI WebSocket connection on component mount
  useEffect(() => {
    if (API_CONFIG.FEATURES.AI_CHAT_ENABLED) {
      // Set a default user ID if not already set (for demo purposes)
      if (!localStorage.getItem('lexa-user-id')) {
        localStorage.setItem('lexa-user-id', 'user-' + Math.floor(Math.random() * 1000));
      }
      
      aiChatAPI.connect().catch(console.error);
    }

    // Listen for AI responses
    const handleAIMessage = (event: CustomEvent) => {
      const response = event.detail;
      console.log('🎯 AI Component received:', response);
      
      // Handle message acknowledgment (when server confirms message receipt)
      if (response.command === 'new_message' && response.message_id) {
        // Message was acknowledged, update chat ID if new chat
        if (response.chat_id) {
          aiChatAPI.setCurrentChatId(response.chat_id);
        }
        return;
      }
      
      // Handle file upload status updates
      if (response.status) {
        const streamingMsg = messages.find(m => m.isStreaming);
        if (streamingMsg) {
          switch (response.status) {
            case 'file_uploaded':
              aiChatActions.updateMessage(streamingMsg.id, {
                content: 'File uploaded successfully. Processing document...'
              });
              break;
            case 'processing':
              aiChatActions.updateMessage(streamingMsg.id, {
                content: 'Analyzing document with AI...'
              });
              break;
            case 'failed':
              aiChatActions.updateMessage(streamingMsg.id, {
                content: 'Sorry, I encountered an error processing your file. Please try again.',
                isStreaming: false,
              });
              aiChatActions.setIsTyping(false);
              aiChatActions.setStreamingMessageId(null);
              break;
          }
        }
        return;
      }
      
      // Handle AI response with content
      if (response.response) {
        // Find the streaming message and update it
        const streamingMsg = messages.find(m => m.isStreaming);
        if (streamingMsg) {
          let sources = undefined;
          
          // Parse legal judgements for sources
          if (response.judgements) {
            try {
              const judgements = JSON.parse(response.judgements);
              if (judgements.judgements && Array.isArray(judgements.judgements)) {
                sources = judgements.judgements.map((j: any, index: number) => ({
                  title: j.document_number || `Legal Reference ${index + 1}`,
                  url: j.document_url || '#'
                }));
              }
            } catch (e) {
              console.warn('Failed to parse judgements:', e);
            }
          }
          
          // Add first_doc as additional source
          if (response.first_doc && !sources) {
            sources = [{ title: 'Legal Context', url: '#' }];
          }
          
          aiChatActions.updateMessage(streamingMsg.id, {
            content: response.response,
            isStreaming: false,
            sources,
          });
          aiChatActions.setIsTyping(false);
          aiChatActions.setStreamingMessageId(null);
        }
      }
    };

    window.addEventListener('ai-message', handleAIMessage as EventListener);

    return () => {
      window.removeEventListener('ai-message', handleAIMessage as EventListener);
      aiChatAPI.disconnect();
    };
  }, [messages]);
  const handleSubmit: FormEventHandler<HTMLFormElement> = useCallback(async (event) => {
    event.preventDefault();

    if (!inputValue.trim() || isTyping || !API_CONFIG.FEATURES.AI_CHAT_ENABLED) return;

    const userMessage: ChatMessage = {
      id: nanoid(),
      content: inputValue.trim(),
      role: 'user',
      timestamp: new Date(),
    };

    aiChatActions.addMessage(userMessage);
    aiChatActions.setInputValue('');
    aiChatActions.setIsTyping(true);

    // Create assistant message placeholder
    const assistantMessageId = nanoid();
    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      content: 'Thinking...',
      role: 'assistant',
      timestamp: new Date(),
      isStreaming: true,
    };

    aiChatActions.addMessage(assistantMessage);
    aiChatActions.setStreamingMessageId(assistantMessageId);

    try {
      // Send message to AI API
      const currentChatId = aiChatAPI.getCurrentChatId();
      await aiChatAPI.sendMessage(inputValue.trim(), currentChatId || undefined);
    } catch (error) {
      console.error('Failed to send message to AI:', error);
      
      // Update message with error
      aiChatActions.updateMessage(assistantMessageId, {
        content: 'Sorry, I encountered an error. Please try again.',
        isStreaming: false,
      });
      aiChatActions.setIsTyping(false);
      aiChatActions.setStreamingMessageId(null);
    }
  }, [inputValue, isTyping]);
  const handleReset = useCallback(() => {
    aiChatActions.resetChat();
  }, []);

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || isTyping || !API_CONFIG.FEATURES.AI_CHAT_ENABLED) return;

    // Validate file type
    if (file.type !== 'application/pdf') {
      alert('Only PDF files are supported');
      return;
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB');
      return;
    }

    const message = inputValue.trim() || `Analyze this document: ${file.name}`;
    
    const userMessage: ChatMessage = {
      id: nanoid(),
      content: message,
      role: 'user',
      timestamp: new Date(),
      attachments: [{
        name: file.name,
        size: file.size,
        type: file.type,
        isUploading: true
      }]
    };

    aiChatActions.addMessage(userMessage);
    aiChatActions.setInputValue('');
    aiChatActions.setIsTyping(true);

    // Create assistant message placeholder
    const assistantMessageId = nanoid();
    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      content: 'Uploading file...',
      role: 'assistant',
      timestamp: new Date(),
      isStreaming: true,
    };

    aiChatActions.addMessage(assistantMessage);
    aiChatActions.setStreamingMessageId(assistantMessageId);

    try {
      // Upload file using the AI API
      const currentChatId = aiChatAPI.getCurrentChatId();
      await aiChatAPI.uploadFileWithMessage(file, message, currentChatId || undefined);
      
      // Update user message to show upload completed
      aiChatActions.updateMessage(userMessage.id, {
        attachments: [{
          name: file.name,
          size: file.size,
          type: file.type,
          isUploading: false
        }]
      });

      // Update assistant message
      aiChatActions.updateMessage(assistantMessageId, {
        content: 'Processing document...'
      });

    } catch (error) {
      console.error('Failed to upload file:', error);
      
      // Update messages with error
      aiChatActions.updateMessage(userMessage.id, {
        attachments: [{
          name: file.name,
          size: file.size,
          type: file.type,
          isUploading: false,
          hasError: true
        }]
      });

      aiChatActions.updateMessage(assistantMessageId, {
        content: 'Sorry, I encountered an error uploading your file. Please try again.',
        isStreaming: false,
      });
      aiChatActions.setIsTyping(false);
      aiChatActions.setStreamingMessageId(null);
    }

    // Clear file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [inputValue, isTyping]);

  const handleFileButtonClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);
  return (
    <div className="flex flex-col max-h-[calc(100vh-var(--header-height))] h-[calc(100vh-var(--header-height))] bg-background relative">
      {/* ChatGPT-style Messages Area */}
      <div className="flex-1 overflow-y-auto  pb-[5rem]">
        <div className="max-w-7xl mx-auto px-4">
          {messages.map((message) => (
            <MessageItem key={message.id} message={message} />
          ))}
          {!messages.length && (
            <div className='w-full flex-1 h-full mt-[25%] items-center justify-center flex flex-col gap-y-4'>
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-green-600 rounded-full flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="text-center mb-6">
                <h3 className="text-lg font-semibold mb-2 text-gray-900">Try These Demo Conversations</h3>
                <p className="text-gray-600 text-sm">
                  Explore how Lexa can help with common legal matters
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Sticky Bottom Input - ChatGPT Style */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-b from-transparent to-white -border-t-border-border">
        <div className="max-w-3xl mx-auto p-2 pb-1">
          <PromptInput onSubmit={handleSubmit} className="relative shadow-lg">
            <PromptInputTextarea
              value={inputValue}
              onChange={(e) => aiChatActions.setInputValue(e.target.value)}
              placeholder="Message Lexa AI..."
              disabled={isTyping}
              className="min-h-[52px]- rounded-md resize-none pr-20"
            />
            <div className="absolute right-2 bottom-2 flex items-center gap-1">
              <button
                type="button"
                onClick={handleFileButtonClick}
                disabled={isTyping}
                className="p-1.5 hover:bg-muted rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title="Upload PDF document"
              >
                <Paperclip className="w-4 h-4 text-muted-foreground" />
              </button>
              <PromptInputSubmit className='rounded-full aspect-square'
                disabled={!inputValue.trim() || isTyping} variant={'ghost'}
                status={isTyping ? 'streaming' : 'ready'}
                size="sm"
              />
            </div>
          </PromptInput>
          <div className="flex items-center justify-center mt-2 text-xs text-muted-foreground">
            Lexa AI can make mistakes. Check important info.
          </div>
        </div>
      </div>
    </div>
  );
};

export default AI;