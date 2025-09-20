'use client';
import { useStore } from '@nanostores/react';
import { useRef, useEffect, useState, Fragment } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send } from 'lucide-react';
import { cn } from '@/lib/utils';
import { computed } from 'nanostores';
import {editorInstance, editorUIState } from '@repo/shadcn-ui/state/editor';
import { AI_ENDPOINTS, BASE_URLS } from '@repo/shadcn-ui/lib/endpoints';


export function EditorAIBar({ }: {}) {
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const selectedText = useStore(computed(editorUIState, (state) => state.selectedText));

  const isOpen = useStore(computed(editorUIState, (state) => state.isAIBarOpen));
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const handleClose = () => {
    editorInstance.get()?.chain().focus();
    editorUIState.set({ ...editorUIState.get(), isAIBarOpen: false, selectedText: '' });
  };
  const handleEscapeEvent = async (e: KeyboardEvent) => e.key.toLowerCase() === 'escape' && handleClose();
  useEffect(() => {
    window.addEventListener('keyup', handleEscapeEvent);
    setTimeout(() => textareaRef.current?.focus(), 100);
    return () => {
      window.removeEventListener('keyup', handleEscapeEvent);
    }
  }, [isOpen]);
  return (
    <Fragment>
      <div onClick={handleClose} className={
        cn(
          'flex-1 h-screen w-screen absolute top-0 left-0 transition-all duration-300',
          isOpen ? 'bg-neutral-300/40 opacity-100 backdrop-blur-sm' : 'opacity-0 pointer-events-none'
        )
      }></div>
      <div className={
        cn(
          'absolute w-full',
          isOpen ? 'top-[60%]' : 'bottom-[100%]'
        )
      }>
        <div className="px-4 py-4 bg-muted/10 border max-w-2xl bg-white shadow-lg rounded-xl mx-auto">
          <div className="py-4 text-neutral-400 text-nowrap text-ellipsis w-full overflow-hidden">
            {selectedText}
          </div>
          <form onSubmit={async (e) => { 
            e.preventDefault();
          }} className="space-y-3">
            <div className="relative">
              <Textarea
                ref={textareaRef}
                value={inputValue.toString()}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about your document..."
                disabled={isLoading} autoFocus
                className="min-h-[60px] max-h-32 resize-none w-full pr-12 text-sm focus:ring-2 focus:ring-primary/20 border-border/50"
                aria-label="Type your message to AI Assistant"
              />
              <Button
                type="submit"
                size="sm"
                disabled={!inputValue.toString().trim() || isLoading}
                className="absolute right-2 bottom-2 h-8 w-8 p-0 shadow-sm bg-gradient-to-br from-primary to-green-600 hover:from-primary/90 hover:to-green-600/90 text-white border-0"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              Press Enter to send, Shift+Enter for new line
            </p>
          </form>
        </div>
      </div>
    </Fragment>
  );
}