import React, { useEffect, useState } from 'react';
import { ChatContainer } from './ChatContainer';
import { ChatInput } from './ChatInput';
import { ConversationHistory } from './ConversationHistory';
import { QuickActions } from './QuickActions';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { initializeChat } from '@/state/chat';
import { ArrowLeft, Sparkles, Menu, History } from 'lucide-react';

export function ChatInterface() {
  const [isMobileHistoryOpen, setIsMobileHistoryOpen] = useState(false);

  useEffect(() => {
    // Initialize chat state on component mount
    initializeChat();
  }, []);

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-background to-muted/20 overflow-hidden">
      {/* Modern Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost" 
                size="sm"
                asChild
                className="text-muted-foreground hover:text-foreground"
              >
                <a href="/home" className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Home
                </a>
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                    <Sparkles className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <h1 className="text-lg font-semibold">Ask Lexa</h1>
                  </div>
                </div>
                <Badge variant="secondary" className="text-xs">
                  Pakistani Legal AI
                </Badge>
              </div>
            </div>
            
            {/* Mobile History Button */}
            <Sheet open={isMobileHistoryOpen} onOpenChange={setIsMobileHistoryOpen}>
              <SheetTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="lg:hidden"
                >
                  <History className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 p-0">
                <ConversationHistory />
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main Chat Layout */}
      <main className="flex-1 flex min-h-0">
        <div className="flex-1 flex container mx-auto max-w-7xl min-h-0">
          {/* Chat Area */}
          <div className="flex-1 flex flex-col min-h-0 px-2 sm:px-4 py-4 sm:py-6">
            <div className="flex-1 max-w-4xl mx-auto w-full flex flex-col gap-2 sm:gap-4 min-h-0">
              {/* Quick Actions */}
              <div className="flex-shrink-0">
                <QuickActions />
              </div>
              
              {/* Messages Container */}
              <div className="flex-1 min-h-0 overflow-hidden">
                <ChatContainer />
              </div>
              
              {/* Input Area */}
              <div className="flex-shrink-0">
                <ChatInput />
              </div>
            </div>
          </div>
          
          {/* Sidebar */}
          <div className="w-80 border-l bg-muted/10 hidden lg:block">
            <ConversationHistory />
          </div>
        </div>
      </main>
    </div>
  );
}