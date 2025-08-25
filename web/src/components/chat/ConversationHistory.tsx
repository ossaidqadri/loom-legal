import React from 'react';
import { useStore } from '@nanostores/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, Download, Share2, MoreVertical, Plus, MessageSquare } from 'lucide-react';
import { chatState, loadConversation, deleteConversation, startNewConversation, shareConversation, downloadConversation } from '@/state/chat';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

export function ConversationHistory() {
  const { conversations, currentConversation } = useStore(chatState);

  if (conversations.length === 0) {
    return (
      <div className="h-full flex flex-col p-4">
        <div className="flex items-center gap-2 mb-6">
          <MessageSquare className="h-5 w-5 text-muted-foreground" />
          <h3 className="font-medium">Chat History</h3>
        </div>
        
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
          <div className="h-12 w-12 rounded-full bg-muted/50 flex items-center justify-center">
            <MessageSquare className="h-6 w-6 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <p className="font-medium text-sm">No conversations yet</p>
            <p className="text-xs text-muted-foreground">Start your first chat with Lexa!</p>
          </div>
          <Button 
            size="sm" 
            onClick={startNewConversation}
            className="mt-4"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Chat
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-medium">Chat History</h3>
          </div>
          <Button 
            size="sm" 
            variant="ghost"
            onClick={startNewConversation}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Conversations List */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {conversations.map((conversation, index) => {
            const isActive = currentConversation?.id === conversation.id;
            const isToday = new Date(conversation.updatedAt || conversation.createdAt || '').toDateString() === new Date().toDateString();
            
            return (
              <div
                key={conversation.id}
                className={`group relative p-3 rounded-lg cursor-pointer transition-colors ${
                  isActive 
                    ? 'bg-accent text-accent-foreground' 
                    : 'hover:bg-accent/50'
                }`}
                onClick={() => loadConversation(conversation.id)}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h4 className="text-sm font-medium truncate flex-1 leading-5">
                    {conversation.title}
                  </h4>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreVertical className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          shareConversation(conversation.id);
                        }}
                      >
                        <Share2 className="h-3 w-3 mr-2" />
                        Share
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadConversation(conversation.id, 'txt');
                        }}
                      >
                        <Download className="h-3 w-3 mr-2" />
                        Export
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteConversation(conversation.id);
                        }}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="h-3 w-3 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                    {conversation.category}
                  </Badge>
                  {isToday && (
                    <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                      Today
                    </Badge>
                  )}
                </div>
                
                <p className="text-xs text-muted-foreground truncate leading-4">
                  {conversation.messages[conversation.messages.length - 1]?.content || 'New conversation'}
                </p>
                
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-muted-foreground">
                    {conversation.messages.length} messages
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(conversation.updatedAt || conversation.createdAt || '').toLocaleDateString()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}