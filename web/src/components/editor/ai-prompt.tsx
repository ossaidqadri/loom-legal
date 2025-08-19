import React, { useRef, useEffect } from 'react';
import { useStore } from '@nanostores/react';
import { aiPromptState, editorInstance } from '@/state/editor';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Sparkles, X, ArrowRight } from 'lucide-react';

export const AIPrompt: React.FC = () => {
  const promptState = useStore(aiPromptState);
  const editor = useStore(editorInstance);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (promptState.isOpen && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [promptState.isOpen]);

  const handleClose = () => {
    aiPromptState.set({ ...promptState, isOpen: false, prompt: '' });
  };

  const handleSubmit = async () => {
    if (!promptState.prompt.trim() || !editor) return;

    aiPromptState.set({ ...promptState, isLoading: true });

    try {
      // Simulate AI response - replace with your AI service
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const aiResponse = `AI generated content based on: "${promptState.prompt}"`;
      
      if (promptState.selectedText) {
        // Replace selected text
        editor.chain().focus().deleteSelection().insertContent(aiResponse).run();
      } else {
        // Insert at cursor
        editor.chain().focus().insertContent(aiResponse).run();
      }
      
      handleClose();
    } catch (error) {
      console.error('AI request failed:', error);
    } finally {
      aiPromptState.set({ ...promptState, isLoading: false });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Escape') {
      handleClose();
    }
  };

  if (!promptState.isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/20 z-50 flex items-center justify-center"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
    >
      <Card className="w-full max-w-2xl mx-4 shadow-xl">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              <h3 className="text-lg font-semibold">AI Assistant</h3>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {promptState.selectedText && (
            <div className="mb-4 p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Selected text:</p>
              <p className="text-sm font-medium">{promptState.selectedText}</p>
            </div>
          )}

          <div className="space-y-4">
            <Textarea
              ref={textareaRef}
              placeholder="Describe what you want to write or edit..."
              value={promptState.prompt}
              onChange={(e) => aiPromptState.set({ ...promptState, prompt: e.target.value })}
              onKeyDown={handleKeyDown}
              className="min-h-[120px] resize-none"
              disabled={promptState.isLoading}
            />

            <div className="flex justify-between items-center">
              <p className="text-sm text-muted-foreground">
                Press {navigator.platform.includes('Mac') ? '⌘' : 'Ctrl'} + Enter to generate
              </p>
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleClose}
                  disabled={promptState.isLoading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!promptState.prompt.trim() || promptState.isLoading}
                  className="min-w-[100px]"
                >
                  {promptState.isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating
                    </>
                  ) : (
                    <>
                      Generate
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};