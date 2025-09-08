'use client';

import { useStore } from '@nanostores/react';
import { useMemo, useRef, useEffect, useState, memo } from 'react';
import { MessageItem } from './message-item';
import { $messageIds, aiChatActions } from '@/state/ai-chat';

interface VirtualMessageListProps {
  className?: string;
}

const VISIBLE_MESSAGES_COUNT = 20; // Only render last N messages

// Memoized message renderer to prevent unnecessary re-renders
const MemoizedMessageItem = memo(MessageItem);

export function VirtualMessageList({ className }: VirtualMessageListProps) {
  const messageIds = useStore($messageIds);
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);

  // Only render the most recent message IDs
  const visibleMessageIds = useMemo(() => {
    if (messageIds.length <= VISIBLE_MESSAGES_COUNT) {
      return messageIds;
    }
    return messageIds.slice(-VISIBLE_MESSAGES_COUNT);
  }, [messageIds]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (shouldAutoScroll && containerRef.current) {
      requestAnimationFrame(() => {
        if (containerRef.current) {
          containerRef.current.scrollTop = containerRef.current.scrollHeight;
        }
      });
    }
  }, [messageIds.length, shouldAutoScroll]);

  // Handle manual scrolling
  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const container = event.currentTarget;
    const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100;
    setShouldAutoScroll(isNearBottom);
  };

  return (
    <div 
      ref={containerRef}
      className={`overflow-y-auto scrollbar-hide overflow-x-hidden ${className}`}
      onScroll={handleScroll}
      style={{ 
        height: 'calc(100vh - var(--header-height) - 8rem)',
        paddingBottom: '5rem',
        width: '100%'
      }}
    >
      <div className="max-w-3xl mx-auto px-4 w-full">
        {/* Show truncation indicator if there are more messages */}
        {messageIds.length > VISIBLE_MESSAGES_COUNT && (
          <div className="py-4 text-center text-sm text-muted-foreground border-b border-border/50">
            Showing last {VISIBLE_MESSAGES_COUNT} messages of {messageIds.length}
            <button 
              className="ml-2 text-primary hover:underline"
              onClick={() => {
                // Could implement "load more" functionality here
                console.log('Load more messages');
              }}
            >
              Load earlier messages
            </button>
          </div>
        )}
        
        {visibleMessageIds.map((messageId) => (
          <MemoizedMessageItem key={messageId} messageId={messageId} />
        ))}
      </div>
    </div>
  );
}