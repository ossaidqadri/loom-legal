'use client';
import { memo } from 'react';
import { Loader } from '@/components/ui/shadcn-io/ai/loader';
import { Response } from '@/components/ui/shadcn-io/ai/response';
import { Source, Sources, SourcesContent, SourcesTrigger } from '@/components/ui/shadcn-io/ai/source';
import { cn } from '@/lib/utils';
import type { ChatMessage } from '@/state/ai-chat';

interface MessageItemProps {
  message: ChatMessage;
}

export const MessageItem = memo<MessageItemProps>(({ message }) => {
  return (
    <div className={cn(
      "py-6 border-b border-border/50",
      message.role === 'assistant' ? 'bg-muted/20' : ''
    )}>
      <div className="flex gap-4">
        <div className="flex-shrink-0">
          <div className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold",
            message.role === 'user' 
              ? 'bg-blue-600 text-white' 
              : 'bg-green-600 text-white'
          )}>
            {message.role === 'user' ? 'U' : 'AI'}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          {message.isStreaming && message.content === '' ? (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader size={16} />
              <span>Thinking...</span>
            </div>
          ) : (
            <div className="prose prose-slate dark:prose-invert max-w-none">
              <Response>{message.content}</Response>
            </div>
          )}
          
          {/* Sources */}
          {message.sources && message.sources.length > 0 && (
            <div className="mt-4">
              <Sources>
                <SourcesTrigger count={message.sources.length} />
                <SourcesContent>
                  {message.sources.map((source, index) => (
                    <Source key={index} href={source.url} title={source.title} />
                  ))}
                </SourcesContent>
              </Sources>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function to prevent unnecessary re-renders
  return (
    prevProps.message.id === nextProps.message.id &&
    prevProps.message.content === nextProps.message.content &&
    prevProps.message.isStreaming === nextProps.message.isStreaming &&
    prevProps.message.sources?.length === nextProps.message.sources?.length
  );
});

MessageItem.displayName = 'MessageItem';