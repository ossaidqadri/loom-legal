import React, { useEffect, useRef } from 'react';
import { useStore } from '@nanostores/react';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { chatState, startNewConversation, saveScrollPosition, getSavedScrollPosition, retryLastMessage, clearError } from '@/state/chat';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { DemoConversations } from './DemoConversations';
import { SuggestedPrompts } from './SuggestedPrompts';
import { ChevronDown, AlertTriangle, RefreshCw, X } from 'lucide-react';

export function ChatContainer() {
  const { currentConversation, isTyping, isGenerating, streamingMessage, error, retryCount } = useStore(chatState);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showScrollButton, setShowScrollButton] = React.useState(false);
  const [isUserScrolling, setIsUserScrolling] = React.useState(false);
  
  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ 
        behavior: 'smooth',
        block: 'end'
      });
    }
  };
  
  // Handle scroll position and visibility
  const handleScroll = (scrollTop: number, scrollHeight: number, clientHeight: number) => {
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    setShowScrollButton(!isNearBottom && scrollHeight > clientHeight);
    
    // Save scroll position
    if (currentConversation) {
      saveScrollPosition(currentConversation.id, scrollTop);
    }
  };
  
  // Scroll to bottom when messages change or during streaming (only if user isn't actively scrolling)
  useEffect(() => {
    if ((currentConversation?.messages.length || isTyping || streamingMessage) && !isUserScrolling) {
      const timer = setTimeout(() => {
        scrollToBottom();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [currentConversation?.messages, isTyping, streamingMessage, isUserScrolling]);
  
  // Restore scroll position when conversation changes
  useEffect(() => {
    if (currentConversation && scrollAreaRef.current) {
      const savedPosition = getSavedScrollPosition(currentConversation.id);
      if (savedPosition > 0) {
        scrollAreaRef.current.scrollTop = savedPosition;
      }
    }
  }, [currentConversation?.id]);

  if (!currentConversation) {
    return (
      <Card className="flex-1 p-6">
        <ScrollArea className="h-full">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2 text-gray-900">Ask Lexa</h2>
              <p className="text-gray-600 mb-4">
                Your specialized legal AI assistant for Pakistani law. Get expert guidance on 
                contracts, court procedures, legal documentation, and compliance matters.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button 
                  onClick={() => {
                    console.log('Start new conversation clicked');
                    startNewConversation();
                  }} 
                  size="lg"
                >
                  Start New Conversation
                </Button>
              </div>
            </div>
            
            <SuggestedPrompts />
            
            <div className="mt-8">
              <DemoConversations />
            </div>
          </div>
        </ScrollArea>
      </Card>
    );
  }

  return (
    <Card className="flex-1 flex flex-col h-full">
      <div className="border-b p-4">
        <h2 className="font-semibold text-lg">{currentConversation.title}</h2>
        <p className="text-sm text-muted-foreground">{currentConversation.category}</p>
      </div>
      
      <div className="flex-1 relative">
        <ScrollArea 
          ref={scrollAreaRef}
          className="flex-1 p-4 h-full scrollbar-chat scroll-smooth mobile-scroll chat-mobile"
          onScrollPositionChange={handleScroll}
        >
          <div className="space-y-4 min-h-full">
            {currentConversation.messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isTyping && <TypingIndicator />}
            
            {/* Error Alert */}
            {error && (
              <Alert className="border-destructive/50 bg-destructive/10">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                <AlertDescription className="flex items-center justify-between">
                  <span className="text-destructive">{error}</span>
                  <div className="flex items-center gap-2 ml-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={retryLastMessage}
                      className="h-7 text-xs"
                    >
                      <RefreshCw className="h-3 w-3 mr-1" />
                      Retry
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={clearError}
                      className="h-7 w-7 p-0"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>
            )}
            
            {/* Invisible div to scroll to */}
            <div ref={messagesEndRef} className="h-1" />
          </div>
        </ScrollArea>
        
        {/* Jump to bottom button */}
        {showScrollButton && (
          <Button
            size="icon"
            className="absolute bottom-4 right-4 jump-to-bottom rounded-full shadow-lg z-10 h-10 w-10"
            onClick={() => {
              scrollToBottom();
              setIsUserScrolling(false);
            }}
          >
            <ChevronDown className="h-4 w-4" />
          </Button>
        )}
      </div>
    </Card>
  );
}