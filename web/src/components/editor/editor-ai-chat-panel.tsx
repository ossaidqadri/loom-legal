'use client';
import { useStore } from '@nanostores/react';
import { useState, useCallback, type FormEventHandler, useRef, useEffect } from 'react';
import { nanoid } from 'nanoid';
import {
  $messages,
  $inputValue,
  $isTyping,
  // $streamingMessageId,
  aiChatActions,
  type ChatMessage
} from '@/state/ai-chat';
import { MessageItem } from '@/components/ai/message-item';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Send, Sparkles, X, MessageSquare, Minimize2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { editorActions, editorUIState } from '@repo/shadcn-ui/state/editor';
import { computed } from 'nanostores';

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
  // isOpen: boolean;
  // onClose: () => void;
  // onMinimize?: () => void;
}

export function EditorAIChatPanel({ }: EditorAIChatPanelProps) {
  const messages = useStore($messages);
  const isOpen = useStore(computed(editorUIState, (state) => state.isAIPanelOpen));

  // Use a direct call to the nanostore actions, no need for useCallback
  const handleCloseAIPanel = () => editorActions.setAIPanelOpen(false);
  const inputValue = useStore($inputValue); 
  const isTyping = useStore($isTyping);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const simulateTyping = useCallback((messageId: string, content: string, reasoning?: string, sources?: Array<{ title: string; url: string }>) => {
    let currentIndex = 0;
    const typeInterval = setInterval(() => {
      const currentContent = content.slice(0, currentIndex);
      aiChatActions.updateMessage(messageId, {
        content: currentContent,
        reasoning: currentIndex >= content.length ? reasoning : undefined,
        sources: currentIndex >= content.length ? sources : undefined,
      });

      currentIndex += Math.random() > 0.1 ? 1 : 0;

      if (currentIndex >= content.length) {
        clearInterval(typeInterval);
        aiChatActions.setIsTyping(false);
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
      };

      aiChatActions.addMessage(assistantMessage);
      simulateTyping(assistantMessageId, responseData.content, responseData.reasoning, responseData.sources);
    }, 500);
  }, [inputValue, isTyping, simulateTyping]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus textarea when panel opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed right-6 top-24 bottom-6 w-96 bg-background border border-border rounded-xl shadow-2xl flex flex-col z-50 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/20">
        <div className="flex items-center gap-3">
          {/* <div className="w-8 h-8 bg-gradient-to-br from-primary to-green-600 rounded-full flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-foreground">AI Assistant</h3>
            <p className="text-xs text-muted-foreground">Writing & editing help</p>
          </div> */}
        </div>
        <div className="flex items-center gap-1">
          {handleCloseAIPanel && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCloseAIPanel}
              className="h-8 w-8 p-0"
              aria-label="Minimize AI Assistant"
            >
              <Minimize2 className="h-4 w-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCloseAIPanel}
            className="h-8 w-8 p-0"
            aria-label="Close AI Assistant"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="px-4 py-4 space-y-6" role="log" aria-live="polite" aria-label="Chat conversation">
            {messages.length === 0 ? (
              <div className="text-center py-12 px-4 text-muted-foreground">
                <div className="w-12 h-12 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h4 className="font-medium text-sm text-foreground mb-2">Ready to help!</h4>
                <p className="text-sm leading-relaxed">Ask me anything about your document. I can help with:</p>
                <ul className="text-xs mt-3 space-y-1 text-left max-w-48 mx-auto">
                  <li>• Writing and editing</li>
                  <li>• Grammar and style</li>
                  <li>• Document structure</li>
                  <li>• Content suggestions</li>
                </ul>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <div key={message.id} className="text-sm">
                    <MessageItem message={message} />
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>
        </ScrollArea>
      </div>

      <Separator />

      {/* Input Area */}
      <div className="px-4 py-4 bg-muted/10">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <Textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => aiChatActions.setInputValue(e.target.value)}
              placeholder="Ask about your document..."
              disabled={isTyping}
              className="min-h-[60px] max-h-32 resize-none pr-12 text-sm focus:ring-2 focus:ring-primary/20 border-border/50"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e as any);
                }
              }}
              aria-label="Type your message to AI Assistant"
            />
            <Button
              type="submit"
              size="sm"
              disabled={!inputValue.trim() || isTyping}
              className="absolute right-2 bottom-2 h-8 w-8 p-0 shadow-sm"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Press Enter to send, Shift+Enter for new line
          </p>
        </form>
      </div>
    </div>
  );
}