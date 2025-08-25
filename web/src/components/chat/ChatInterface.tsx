import React, { useEffect } from 'react';
import { ChatContainer } from './ChatContainer';
import { ChatInput } from './ChatInput';
import { ConversationHistory } from './ConversationHistory';
import { QuickActions } from './QuickActions';
import { initializeChat } from '@/state/chat';

export function ChatInterface() {
  useEffect(() => {
    // Initialize chat state on component mount
    initializeChat();
  }, []);

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden chat-interface">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <a 
                href="/home" 
                className="text-muted-foreground hover:text-foreground transition-colors"
                title="Back to Home"
              >
                ← Back to Home
              </a>
              <div className="border-l pl-4">
                <h1 className="text-2xl font-bold">Ask Lexa</h1>
                <p className="text-muted-foreground text-sm">Legal AI Assistant</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex container mx-auto px-2 md:px-4 py-4 md:py-6 gap-2 md:gap-4 max-w-7xl min-h-0">
        <div className="flex-1 flex flex-col gap-2 md:gap-4 max-w-4xl mx-auto min-h-0">
          <div className="flex-shrink-0">
            <QuickActions />
          </div>
          <div className="flex-1 min-h-0 overflow-hidden">
            <ChatContainer />
          </div>
          <div className="flex-shrink-0">
            <ChatInput />
          </div>
        </div>
        <div className="flex-shrink-0">
          <ConversationHistory />
        </div>
      </div>
    </div>
  );
}