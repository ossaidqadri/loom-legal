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
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} group`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarFallback className={isUser ? 'bg-primary text-primary-foreground' : 'bg-muted'}>
          {isUser ? 'U' : 'L'}
        </AvatarFallback>
      </Avatar>
      
      <div className={`flex flex-col gap-1 max-w-[80%] ${isUser ? 'items-end' : 'items-start'}`}>
        <Card className={`${isUser ? 'bg-primary text-primary-foreground' : 'bg-white border border-gray-200 text-gray-900'}`}>
          <CardContent className="p-3">
            <p className={`text-sm whitespace-pre-wrap leading-relaxed ${isUser ? 'text-primary-foreground' : 'text-gray-900'}`}>
              {message.content}
            </p>
          </CardContent>
        </Card>
        
        <div className="flex items-center gap-2 justify-between">
          <Badge variant="outline" className="text-xs">
            {timestamp.toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit',
              hour12: true 
            })}
          </Badge>
          
          {/* Message Actions */}
          {(isHovered || (typeof window !== 'undefined' && window.innerWidth <= 768)) && (
            <div className={`flex items-center gap-1 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-6 opacity-70 hover:opacity-100"
                onClick={handleCopy}
              >
                <Copy className="h-3 w-3" />
              </Button>
              
              {!isUser && (
                <>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 opacity-70 hover:opacity-100"
                    onClick={handleRegenerate}
                  >
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6 opacity-70 hover:opacity-100"
                      >
                        <MoreHorizontal className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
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
    </div>
  );
}