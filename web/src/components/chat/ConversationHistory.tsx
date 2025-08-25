import React from 'react';
import { useStore } from '@nanostores/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, Download, Share2, MoreVertical } from 'lucide-react';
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
      <Card className="w-80 hidden lg:block">
        <CardHeader>
          <CardTitle className="text-sm">Chat History</CardTitle>
        </CardHeader>
        <CardContent className="text-center text-muted-foreground text-sm">
          No conversations yet. Start your first chat with Lexa!
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-80 hidden lg:block">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">Chat History</CardTitle>
          <Button 
            size="sm" 
            variant="secondary"
            onClick={startNewConversation}
            className="text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            New Chat
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[400px] scrollbar-visible scroll-smooth">
          <div className="space-y-2 p-3">
            {conversations.map((conversation) => (
              <div
                key={conversation.id}
                className={`p-3 rounded-lg cursor-pointer transition-colors border group ${
                  currentConversation?.id === conversation.id
                    ? 'bg-primary/10 border-primary/20'
                    : 'hover:bg-muted border-transparent'
                }`}
                onClick={() => loadConversation(conversation.id)}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h4 className="text-sm font-medium truncate flex-1 text-gray-900">
                    {conversation.title}
                  </h4>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6 opacity-0 group-hover:opacity-100"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreVertical className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          shareConversation(conversation.id);
                        }}
                      >
                        <Share2 className="h-3 w-3 mr-2" />
                        Share Conversation
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadConversation(conversation.id, 'txt');
                        }}
                      >
                        <Download className="h-3 w-3 mr-2" />
                        Export as Text
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadConversation(conversation.id, 'json');
                        }}
                      >
                        <Download className="h-3 w-3 mr-2" />
                        Export as JSON
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteConversation(conversation.id);
                        }}
                        className="text-red-600"
                      >
                        <Trash2 className="h-3 w-3 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                
                <Badge variant="secondary" className="text-xs mb-2 bg-gray-100 text-gray-800">
                  {conversation.category}
                </Badge>
                
                <p className="text-xs text-gray-600 truncate">
                  {conversation.messages[0]?.content || 'New conversation'}
                </p>
                
                <p className="text-xs text-gray-500 mt-1">
                  {conversation.messages.length} messages
                </p>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}