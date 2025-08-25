import React, { useState } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Copy, RefreshCw, ThumbsUp, ThumbsDown, MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { ChatMessage } from '@/types/Chat';

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.from === 'user';
  const timestamp = new Date(message.timestamp);
  const [isHovered, setIsHovered] = useState(false);
  
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      console.log('Message copied to clipboard');
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };
  
  const handleRegenerate = () => {
    console.log('Regenerate clicked for message:', message.id);
    // TODO: Implement regeneration logic
  };
  
  const handleThumbsUp = () => {
    console.log('Thumbs up clicked for message:', message.id);
  };
  
  const handleThumbsDown = () => {
    console.log('Thumbs down clicked for message:', message.id);
  };
  
  return (
    <div 
      className={`flex gap-4 w-full ${isUser ? 'justify-end' : 'justify-start'} group`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="article"
      aria-label={`Message from ${isUser ? 'you' : 'Lexa'} at ${timestamp.toLocaleString()}`}
    >
      <div className={`flex gap-3 max-w-[85%] md:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {!isUser && (
          <Avatar className="h-8 w-8 flex-shrink-0 mt-1">
            <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-medium">
              L
            </AvatarFallback>
          </Avatar>
        )}
        
        <div className={`flex flex-col gap-2 ${isUser ? 'items-end' : 'items-start'}`}>
          <div className={`relative group ${
            isUser 
              ? 'bg-primary text-primary-foreground rounded-2xl rounded-br-md px-4 py-2.5' 
              : 'bg-muted/50 border rounded-2xl rounded-bl-md px-4 py-2.5'
          }`}>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
              {message.content}
            </p>
          </div>
          
          <div className={`flex items-center gap-2 px-1 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
            <span className="text-xs text-muted-foreground">
              {timestamp.toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
              })}
            </span>
            
            {/* Message Actions */}
            {(isHovered || (typeof window !== 'undefined' && window.innerWidth <= 768)) && (
              <div className={`flex items-center gap-1 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 opacity-60 hover:opacity-100 hover:bg-muted/80"
                  onClick={handleCopy}
                >
                  <Copy className="h-3 w-3" />
                </Button>
                
                {!isUser && (
                  <>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 opacity-60 hover:opacity-100 hover:bg-muted/80"
                      onClick={handleRegenerate}
                    >
                      <RefreshCw className="h-3 w-3" />
                    </Button>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 opacity-60 hover:opacity-100 hover:bg-muted/80"
                        >
                          <MoreHorizontal className="h-3 w-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem onClick={handleThumbsUp}>
                          <ThumbsUp className="h-3 w-3 mr-2" />
                          Good Response
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleThumbsDown}>
                          <ThumbsDown className="h-3 w-3 mr-2" />
                          Poor Response
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {isUser && (
          <Avatar className="h-8 w-8 flex-shrink-0 mt-1">
            <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
              You
            </AvatarFallback>
          </Avatar>
        )}
      </div>
    </div>
  );
}