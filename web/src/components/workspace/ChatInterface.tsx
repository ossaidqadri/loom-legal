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
  const [inputError, setInputError] = useState<string>('');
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

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape key to go back to workspace
      if (e.key === 'Escape' && !isLoading) {
        onBackToWorkspace();
      }
      
      // Cmd/Ctrl + K to focus input
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onBackToWorkspace, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInputError('');
    
    // Validation
    if (!inputValue || !inputValue.trim()) {
      setInputError('Please enter a message');
      inputRef.current?.focus();
      return;
    }
    
    if (inputValue.trim().length < 1) {
      setInputError('Message cannot be empty');
      inputRef.current?.focus();
      return;
    }
    
    if (inputValue.trim().length > 2000) {
      setInputError('Message must be less than 2000 characters');
      inputRef.current?.focus();
      return;
    }
    
    if (isLoading) {
      setInputError('Please wait for the previous message to complete');
      return;
    }
    
    try {
      onSendMessage(inputValue.trim());
      setInputValue('');
      setInputError('');
    } catch (error) {
      setInputError('Failed to send message. Please try again.');
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-x-hidden" role="main" aria-label="Chat interface">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex-shrink-0">
        <div className="flex h-14 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onBackToWorkspace}
              className="gap-2"
              aria-label="Return to workspace"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Workspace
            </Button>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold" id="chat-title">
                {chatTitle || 'Chat with Lexa'}
              </h1>
              {project && (
                <Badge variant="secondary" className="text-xs" aria-label={`Project: ${project}`}>
                  {project}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-hidden" role="log" aria-label="Chat conversation">
        <div className="h-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <div className="mx-auto max-w-4xl px-6 py-8">
            <div className="space-y-8">
            {messages.map((message, index) => (
              <article 
                key={message.id} 
                className="group"
                role="article"
                aria-label={`Message ${index + 1} from ${message.from === 'user' ? 'You' : 'Lexa'}`}
              >
                <div className="flex gap-4 px-4 py-3">
                  {/* Avatar */}
                  <div className="flex-shrink-0">
                    <Avatar className="h-8 w-8" role="img" aria-label={message.from === 'user' ? 'Your avatar' : 'Lexa avatar'}>
                      <AvatarImage 
                        src={message.from === 'user' ? '/avatars/user.png' : '/avatars/lexa.png'} 
                        alt={`${message.from === 'user' ? 'User' : 'Lexa'} avatar`}
                      />
                      <AvatarFallback className="bg-primary/10 text-xs font-medium" aria-hidden="true">
                        {message.from === 'user' ? 'U' : 'L'}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  
                  {/* Message Content */}
                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold" id={`sender-${message.id}`}>
                        {message.from === 'user' ? 'You' : 'Lexa'}
                      </span>
                      <time 
                        className="text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                        dateTime={message.timestamp.toISOString()}
                        aria-label={`Sent at ${message.timestamp.toLocaleTimeString()}`}
                      >
                        {message.timestamp.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </time>
                    </div>
                    
                    <div 
                      className="prose prose-sm max-w-none prose-p:my-2 prose-headings:my-3"
                      aria-labelledby={`sender-${message.id}`}
                    >
                      <MDXRenderer 
                        content={message.content}
                        className="text-sm leading-relaxed text-foreground/90"
                      />
                    </div>
                  </div>
                </div>
              </article>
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
        </div>
      </div>

      {/* Input */}
      <div className="border-t bg-background px-6 py-4 flex-shrink-0" role="region" aria-label="Message input">
        <div className="mx-auto max-w-4xl">
          <form onSubmit={handleSubmit} className="relative space-y-2" aria-label="Send message to Lexa">
            <div className={`flex items-center gap-3 p-3 border rounded-2xl bg-card shadow-sm ${inputError ? 'border-red-500' : 'border-border'}`}>
              <Button 
                type="button" 
                variant="ghost" 
                size="sm"
                className="h-8 w-8 p-0 rounded-lg"
                aria-label="Add attachment"
              >
                <Plus className="h-5 w-5" aria-hidden="true" />
              </Button>
              <Input
                ref={inputRef}
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  if (inputError) setInputError(''); // Clear error on change
                }}
                placeholder="Reply to Lexa..."
                disabled={isLoading}
                className={`flex-1 border-0 bg-transparent shadow-none px-0 ${inputError ? 'focus-visible:ring-red-500' : 'focus-visible:ring-0'}`}
                aria-label="Type your message"
                aria-describedby={inputError ? "chat-input-error" : "chat-title"}
                aria-invalid={inputError ? 'true' : 'false'}
                autoComplete="off"
                maxLength={2000}
              />
              <div className="flex items-center gap-1">
                <span className="text-xs text-muted-foreground">
                  {inputValue.length}/2000
                </span>
                <Button 
                  type="submit" 
                  disabled={!inputValue.trim() || isLoading}
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 rounded-lg"
                  aria-label={isLoading ? "Sending message..." : "Send message"}
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
            {inputError && (
              <p 
                id="chat-input-error" 
                className="text-sm text-red-600 px-3" 
                role="alert"
                aria-live="polite"
              >
                {inputError}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};