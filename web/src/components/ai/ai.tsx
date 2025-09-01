'use client';
import { useStore } from '@nanostores/react';
import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
} from '@/components/ui/shadcn-io/ai/prompt-input';
import { MessageItem } from './message-item';
import { nanoid } from 'nanoid';
import { type FormEventHandler, useCallback } from 'react';
import {
  $messages,
  $inputValue,
  $selectedModel,
  $isTyping,
  $streamingMessageId,
  aiChatActions,
  type ChatMessage
} from '@/state/ai-chat';
import { Sparkles } from 'lucide-react';
const AI = () => {
  const messages = useStore($messages);
  const inputValue = useStore($inputValue);
  const isTyping = useStore($isTyping);
  const streamingMessageId = useStore($streamingMessageId);

  const handleSubmit: FormEventHandler<HTMLFormElement> = useCallback((event) => {
    event.preventDefault();

    if (!inputValue.trim() || isTyping) return;

    const userMessage: ChatMessage = {
      id: nanoid(),
      content: inputValue.trim(),
      role: 'user',
      timestamp: new Date(),
    };

    aiChatActions.addMessage(userMessage);
    aiChatActions.setInputValue('');
    aiChatActions.setIsTyping(true);

  }, [inputValue, isTyping]);
  const handleReset = useCallback(() => {
    aiChatActions.resetChat();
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

      {/* Sticky Bottom Input - ChatGPT Style */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-b from-transparent to-white -border-t-border-border">
        <div className="max-w-3xl mx-auto p-2 pb-1">
          <PromptInput onSubmit={handleSubmit} className="relative shadow-lg">
            <PromptInputTextarea
              value={inputValue}
              onChange={(e) => aiChatActions.setInputValue(e.target.value)}
              placeholder="Message Lexa AI..."
              disabled={isTyping}
              className="min-h-[52px]- rounded-md resize-none pr-12"
            />
            <div className="absolute right-2 bottom-2">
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