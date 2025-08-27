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
import { type FormEventHandler, useCallback } from 'react';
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
import { Sparkles } from 'lucide-react';
const sampleResponses = [
  {
    content: "I'd be happy to help you with that! React is a powerful JavaScript library for building user interfaces. What specific aspect would you like to explore?",
    reasoning: "The user is asking about React, which is a broad topic. I should provide a helpful overview while asking for more specific information to give a more targeted response.",
    sources: [
      { title: "React Official Documentation", url: "https://react.dev" },
      { title: "React Developer Tools", url: "https://react.dev/learn" }
    ]
  },
  {
    content: "Next.js is an excellent framework built on top of React that provides server-side rendering, static site generation, and many other powerful features out of the box.",
    reasoning: "The user mentioned Next.js, so I should explain its relationship to React and highlight its key benefits for modern web development.",
    sources: [
      { title: "Next.js Documentation", url: "https://nextjs.org/docs" },
      { title: "Vercel Next.js Guide", url: "https://vercel.com/guides/nextjs" }
    ]
  },
  {
    content: "TypeScript adds static type checking to JavaScript, which helps catch errors early and improves code quality. It's particularly valuable in larger applications.",
    reasoning: "TypeScript is becoming increasingly important in modern development. I should explain its benefits while keeping the explanation accessible.",
    sources: [
      { title: "TypeScript Handbook", url: "https://www.typescriptlang.org/docs" },
      { title: "TypeScript with React", url: "https://react.dev/learn/typescript" }
    ]
  }
];
const AI = () => {
  const messages = useStore($messages);
  const inputValue = useStore($inputValue);
  const selectedModel = useStore($selectedModel);
  const isTyping = useStore($isTyping);
  const streamingMessageId = useStore($streamingMessageId);

  const simulateTyping = useCallback((messageId: string, content: string, reasoning?: string, sources?: Array<{ title: string; url: string }>) => {
    let currentIndex = 0;
    const typeInterval = setInterval(() => {
      const currentContent = content.slice(0, currentIndex);
      aiChatActions.updateMessage(messageId, {
        content: currentContent,
        isStreaming: currentIndex < content.length,
        reasoning: currentIndex >= content.length ? reasoning : undefined,
        sources: currentIndex >= content.length ? sources : undefined,
      });

      currentIndex += Math.random() > 0.1 ? 1 : 0;

      if (currentIndex >= content.length) {
        clearInterval(typeInterval);
        aiChatActions.setIsTyping(false);
        aiChatActions.setStreamingMessageId(null);
      }
    }, 50);
    return () => clearInterval(typeInterval);
  }, []);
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

    setTimeout(() => {
      const responseData = sampleResponses[Math.floor(Math.random() * sampleResponses.length)];
      const assistantMessageId = nanoid();

      const assistantMessage: ChatMessage = {
        id: assistantMessageId,
        content: '',
        role: 'assistant',
        timestamp: new Date(),
        isStreaming: true,
      };

      aiChatActions.addMessage(assistantMessage);
      aiChatActions.setStreamingMessageId(assistantMessageId);

      simulateTyping(assistantMessageId, responseData.content, responseData.reasoning, responseData.sources);
    }, 800);
  }, [inputValue, isTyping, simulateTyping]);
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