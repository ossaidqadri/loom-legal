import React from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function TypingIndicator() {
  return (
    <div className="flex gap-3 flex-row">
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarFallback className="bg-muted">
          L
        </AvatarFallback>
      </Avatar>
      
      <Card className="bg-muted max-w-[200px]">
        <CardContent className="p-3">
          <div className="flex items-center gap-1">
            <span className="text-sm text-muted-foreground">Lexa is typing</span>
            <div className="flex gap-1">
              <div className="w-1 h-1 bg-current rounded-full animate-pulse"></div>
              <div className="w-1 h-1 bg-current rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-1 h-1 bg-current rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}