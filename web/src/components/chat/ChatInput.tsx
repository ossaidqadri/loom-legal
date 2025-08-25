import React, { useState, useRef } from 'react';
import { useStore } from '@nanostores/react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Send, Square } from 'lucide-react';
import { chatState, sendMessage, stopGeneration } from '@/state/chat';

export function ChatInput() {
  const [inputValue, setInputValue] = useState('');
  const { isLoading, isTyping, isGenerating } = useStore(chatState);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submit clicked', { inputValue, isLoading, isTyping });
    
    if (!inputValue.trim() || isLoading || isTyping) {
      console.log('Submit blocked:', { isEmpty: !inputValue.trim(), isLoading, isTyping });
      return;
    }

    const messageContent = inputValue.trim();
    setInputValue('');
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    try {
      console.log('Sending message:', messageContent);
      await sendMessage(messageContent);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      console.log('Enter key pressed');
      handleSubmit(e);
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    const maxHeight = 120; // Max 5 lines approximately
    textarea.style.height = Math.min(textarea.scrollHeight, maxHeight) + 'px';
  };

  return (
    <div className="relative">
      <Card className="border shadow-lg bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <CardContent className="p-0">
          <form onSubmit={handleSubmit} className="relative">
            <Textarea
              ref={textareaRef}
              value={inputValue}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              placeholder="Ask Lexa about Pakistani law, contracts, legal procedures..."
              className="min-h-[60px] max-h-[120px] resize-none border-0 bg-transparent px-4 py-4 pr-16 text-sm placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
              disabled={isLoading || isTyping}
            />
            
            <div className="absolute bottom-2 right-2 flex items-center gap-2">
              {isGenerating ? (
                <Button 
                  type="button" 
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    console.log('Stop generation clicked');
                    stopGeneration();
                  }}
                  className="h-9 w-9"
                >
                  <Square className="h-4 w-4" />
                </Button>
              ) : (
                <Button 
                  type="submit" 
                  size="sm"
                  disabled={!inputValue.trim() || isLoading || isTyping}
                  className="h-9 w-9 bg-primary hover:bg-primary/90"
                >
                  <Send className="h-4 w-4" />
                </Button>
              )}
            </div>
          </form>
          
          {inputValue && (
            <div className="flex justify-between items-center px-4 pb-2 text-xs text-muted-foreground">
              <span>Press Enter to send, Shift+Enter for new line</span>
              <span className={inputValue.length > 800 ? 'text-warning' : ''}>{inputValue.length}/1000</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}