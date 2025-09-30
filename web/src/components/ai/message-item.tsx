'use client';
import { memo } from 'react';
import { Loader } from '@/components/ui/shadcn-io/ai/loader';
import { Response } from '@/components/ui/shadcn-io/ai/response';
import { Source, Sources, SourcesContent, SourcesTrigger } from '@/components/ui/shadcn-io/ai/source';
import { cn } from '@/lib/utils';
import { FileText, AlertCircle } from 'lucide-react';
import type { ChatMessage } from '@/state/ai-chat';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface MessageItemProps {
  message: ChatMessage;
  userAvatarUrl?: string;
  userInitials?: string;
}

export const MessageItem = memo<MessageItemProps>(({ message, userAvatarUrl, userInitials }) => {
  return (
    <div className={cn(
      "py-6 border-b border-border/50",
      message.role === 'assistant' ? 'bg-muted/20' : ''
    )}>
      <div className="flex gap-4">
        <div className="flex-shrink-0">
          {message.role === 'user' ? (
            <Avatar className="w-8 h-8 bg-neutral-200">
              <AvatarImage src={userAvatarUrl || "/avatars/avatar-3.png"} />
              <AvatarFallback>{userInitials || 'U'}</AvatarFallback>
            </Avatar>
          ) : (
            <div className="w-8 h-8 flex items-center justify-center text-sm font-semibold bg-primary rounded-full text-white">
              AI
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          {/* Attachments */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="mb-3">
              {message.attachments.map((attachment, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex items-center gap-2 p-3 rounded-lg border text-sm",
                    attachment.hasError 
                      ? "bg-red-50 border-red-200 text-red-700" 
                      : "bg-muted border-border"
                  )}
                >
                  <div className="flex-shrink-0">
                    {attachment.hasError ? (
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    ) : attachment.isUploading ? (
                      <Loader size={16} />
                    ) : (
                      <FileText className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="truncate font-medium">{attachment.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {(attachment.size / 1024 / 1024).toFixed(1)} MB
                      {attachment.isUploading && " • Uploading..."}
                      {attachment.hasError && " • Upload failed"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {message.isThinking && message.content === '' ? (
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
    prevProps.message.sources?.length === nextProps.message.sources?.length &&
    prevProps.message.attachments?.length === nextProps.message.attachments?.length &&
    JSON.stringify(prevProps.message.attachments) === JSON.stringify(nextProps.message.attachments) &&
    prevProps.userAvatarUrl === nextProps.userAvatarUrl &&
    prevProps.userInitials === nextProps.userInitials
  );
});

MessageItem.displayName = 'MessageItem';