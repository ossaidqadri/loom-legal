'use client';
import { useStore } from '@nanostores/react';
import { useState, useCallback, type FormEventHandler } from 'react';
import { nanoid } from 'nanoid';
import {
  $messages,
  $inputValue,
  $isTyping,
  $streamingMessageId,
  aiChatActions,
  type ChatMessage
} from '@/state/ai-chat';
import { MessageItem } from '@/components/ai/message-item';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Send, Sparkles, X, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

const sampleResponses = [
  {
    content: "I'd be happy to help you with your document! What specific aspect would you like assistance with - writing, editing, formatting, or something else?",
    reasoning: "The user is asking for help while editing. I should provide writing and editing assistance contextual to their document work.",
    sources: [
      { title: "Writing Best Practices", url: "#" },
      { title: "Document Formatting Guide", url: "#" }
    ]
  },
  {
    content: "I can help you improve your writing, suggest better phrasing, check grammar, or help you organize your ideas more effectively. What would you like to focus on?",
    reasoning: "The user needs writing assistance. I should offer specific ways I can help with their document editing process.",
    sources: [
      { title: "Grammar and Style Guide", url: "#" },
      { title: "Content Organization Tips", url: "#" }
    ]
  }
];

interface EditorAIChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EditorAIChatPanel({ isOpen, onClose }: EditorAIChatPanelProps) {
  const messages = useStore($messages);
  const inputValue = useStore($inputValue);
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
    }, 30);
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
    }, 500);
  }, [inputValue, isTyping, simulateTyping]);

  if (!isOpen) return null;

  return (
    <div className="fixed right-4 top-20 bottom-4 w-96 bg-background border border-border rounded-lg shadow-lg flex flex-col z-50">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gradient-to-br from-primary to-green-600 rounded-full flex items-center justify-center">
            <Sparkles className="w-3 h-3 text-white" />
          </div>
          <h3 className="font-semibold text-sm">AI Assistant</h3>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0">
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="p-2 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageSquare className="w-8 h-8 mx-auto mb-3 opacity-50" />
                <p className="text-sm">Ask me anything about your document!</p>
                <p className="text-xs mt-1">I can help with writing, editing, and formatting.</p>
              </div>
            ) : (
              messages.map((message) => (
                <div key={message.id} className="text-sm">
                  <MessageItem message={message} />
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>

      <Separator />

      {/* Input Area */}
      <div className="p-3">
        <form onSubmit={handleSubmit} className="space-y-2">
          <div className="relative">
            <Textarea
              value={inputValue}
              onChange={(e) => aiChatActions.setInputValue(e.target.value)}
              placeholder="Ask about your document..."
              disabled={isTyping}
              className="min-h-[60px] resize-none pr-12 text-sm"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e as any);
                }
              }}
            />
            <Button
              type="submit"
              size="sm"
              disabled={!inputValue.trim() || isTyping}
              className="absolute right-2 bottom-2 h-8 w-8 p-0"
            >
              <Send className="h-3 w-3" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}