'use client';

import { memo, useCallback } from 'react';
import { useStore } from '@nanostores/react';
import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
} from '@/components/ui/shadcn-io/ai/prompt-input';
import { $inputValue, $isTyping, $isStreaming, aiChatActions } from '@/state/ai-chat';
import { cn } from '@repo/shadcn-ui/lib/utils';

interface IsolatedPromptInputProps {
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  className?: string;
}

// Isolated input component that won't cause parent re-renders
const IsolatedPromptInput = memo(({ onSubmit, className }: IsolatedPromptInputProps) => {
  const inputValue = useStore($inputValue);
  const isTyping = useStore($isTyping);
  const isStreaming = useStore($isStreaming);

  // Memoized handlers to prevent re-renders
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    aiChatActions.setInputValue(e.target.value);
  }, []);

  const handleSubmit = useCallback(async (event: React.FormEvent<HTMLFormElement>) => {
    await onSubmit(event);
  }, [onSubmit]);

  return (
    <div className={cn(`bottom-0 left-72 right-80 bg-gradient-to-b from-transparent to-neutral-100`, className)}>
      <div className="max-w-3xl mx-auto p-4 pb-2 group">
        <PromptInput onSubmit={handleSubmit} className="relative shadow-lg rounded-sm group-hover:rounded-xl duration-150">
          <PromptInputTextarea
            value={inputValue}
            onChange={handleInputChange}
            placeholder="Message Lexa AI..."
            disabled={isTyping || isStreaming}
            className="min-h-[52px] resize-none pr-20"
          />
          <div className="absolute right-2 bottom-2 flex items-center gap-1">
            <PromptInputSubmit
              className='rounded-full aspect-square'
              disabled={!inputValue.trim() || isTyping || isStreaming}
              variant={'ghost'}
              status={isTyping || isStreaming ? 'streaming' : 'ready'}
              size="sm"
            />
          </div>
        </PromptInput>
        <div className="flex items-center justify-center mt-2 text-xs text-muted-foreground">
          Lexa AI can make mistakes. Check important info.
        </div>
      </div>
    </div>
  );
});

IsolatedPromptInput.displayName = 'IsolatedPromptInput';

export { IsolatedPromptInput };