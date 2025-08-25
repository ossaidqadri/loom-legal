import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { loadDemoConversation } from '@/state/chat';
import mockConversationsData from '@/data/chat/mock-conversations.json';
import type { Conversation } from '@/types/Chat';

const mockConversations = mockConversationsData as Conversation[];

export function DemoConversations() {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold mb-2 text-gray-900">Try These Demo Conversations</h3>
        <p className="text-gray-600 text-sm">
          Explore how Lexa can help with common legal matters
        </p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2">
        {mockConversations.map((conversation) => (
          <Card key={conversation.id} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base font-medium line-clamp-2">
                  {conversation.title}
                </CardTitle>
                <Badge variant="secondary" className="text-xs flex-shrink-0">
                  {conversation.category}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {conversation.messages[0]?.content}
              </p>
              <Button 
                size="sm" 
                variant="secondary" 
                onClick={() => {
                  console.log('Demo conversation clicked:', conversation.id);
                  loadDemoConversation(conversation.id);
                }}
                className="w-full text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                View Conversation
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}