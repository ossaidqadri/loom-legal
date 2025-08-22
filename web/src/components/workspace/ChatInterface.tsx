import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Send, Plus } from 'lucide-react';
import type { Message } from '@/types/chat';
import MDXRenderer from '@/components/ai/MDXRenderer';

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  onBackToWorkspace: () => void;
  isLoading?: boolean;
  chatTitle?: string;
  project?: string;
}

export const ChatInterface = ({ 
  messages, 
  onSendMessage, 
  onBackToWorkspace, 
  isLoading = false,
  chatTitle,
  project
}: ChatInterfaceProps) => {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;
    
    onSendMessage(inputValue.trim());
    setInputValue('');
  };

  return (
    <div className="flex h-screen flex-col overflow-x-hidden">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex-shrink-0">
        <div className="flex h-14 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onBackToWorkspace}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Workspace
            </Button>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold">
                {chatTitle || 'Chat with Lexa'}
              </h1>
              {project && (
                <Badge variant="secondary" className="text-xs">
                  {project}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1">
        <div className="mx-auto max-w-4xl px-6 py-8">
          <div className="space-y-8">
            {messages.map((message) => (
              <div key={message.id} className="group">
                <div className="flex gap-4 px-4 py-3">
                  {/* Avatar */}
                  <div className="flex-shrink-0">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={message.from === 'user' ? '/avatars/user.png' : '/avatars/lexa.png'} />
                      <AvatarFallback className="bg-primary/10 text-xs font-medium">
                        {message.from === 'user' ? 'U' : 'L'}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  
                  {/* Message Content */}
                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">
                        {message.from === 'user' ? 'You' : 'Lexa'}
                      </span>
                      <span className="text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    
                    <div className="prose prose-sm max-w-none prose-p:my-2 prose-headings:my-3">
                      <MDXRenderer 
                        content={message.content}
                        className="text-sm leading-relaxed text-foreground/90"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Loading State */}
            {isLoading && (
              <div className="group">
                <div className="flex gap-4 px-4 py-3">
                  <div className="flex-shrink-0">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="/avatars/lexa.png" />
                      <AvatarFallback className="bg-primary/10 text-xs font-medium">
                        L
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">Lexa</span>
                      <span className="text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                        {new Date().toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-sm">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                        <span className="text-muted-foreground">Lexa is thinking...</span>
                      </div>
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-4/5" />
                        <Skeleton className="h-4 w-3/4" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="border-t bg-background px-6 py-4 flex-shrink-0">
        <div className="mx-auto max-w-4xl">
          <form onSubmit={handleSubmit} className="relative">
            <div className="flex items-center gap-3 p-3 border border-border rounded-2xl bg-card shadow-sm">
              <Button 
                type="button" 
                variant="ghost" 
                size="sm"
                className="h-8 w-8 p-0 rounded-lg"
              >
                <Plus className="h-5 w-5" />
              </Button>
              <Input
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Reply to Lexa..."
                disabled={isLoading}
                className="flex-1 border-0 bg-transparent focus-visible:ring-0 shadow-none px-0"
              />
              <Button 
                type="submit" 
                disabled={!inputValue.trim() || isLoading}
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 rounded-lg"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};