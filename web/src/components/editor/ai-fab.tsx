'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Sparkles, MessageSquare, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AIFabProps {
  isOpen: boolean;
  onClick: () => void;
  hasUnreadMessages?: boolean;
  className?: string;
}

export function AIFab({ isOpen, onClick, hasUnreadMessages = false, className }: AIFabProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            onClick={onClick}
            className={cn(
              "fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 z-40",
              "bg-gradient-to-br from-primary to-green-600 hover:from-primary/90 hover:to-green-600/90",
              "border-2 border-white/20 active:scale-95",
              "focus:outline-none focus:ring-4 focus:ring-primary/30",
              isOpen && "rotate-45 shadow-xl",
              className
            )}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            aria-label={isOpen ? "Close AI Assistant" : "Open AI Assistant"}
          >
            <div className="relative">
              {isOpen ? (
                <X className="h-6 w-6 text-white" />
              ) : (
                <>
                  <Sparkles 
                    className={cn(
                      "h-6 w-6 text-white transition-transform duration-200",
                      isHovered && "scale-110"
                    )} 
                  />
                  {hasUnreadMessages && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse" />
                  )}
                </>
              )}
            </div>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left" className="mr-2">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            <span>{isOpen ? "Close" : "Open"} AI Assistant</span>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

interface AIFabWithExpandedStateProps {
  isExpanded?: boolean;
  onClick: () => void;
  onQuickAction?: (action: string) => void;
  hasUnreadMessages?: boolean;
}

export function AIFabWithExpandedState({ 
  isExpanded = false, 
  onClick, 
  onQuickAction,
  hasUnreadMessages = false 
}: AIFabWithExpandedStateProps) {
  const quickActions = [
    { id: 'improve', label: 'Improve writing', icon: '✨' },
    { id: 'grammar', label: 'Check grammar', icon: '📝' },
    { id: 'summarize', label: 'Summarize', icon: '📋' }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {/* Quick Actions */}
      {isExpanded && (
        <div className="mb-4 space-y-2">
          {quickActions.map((action, index) => (
            <div
              key={action.id}
              className="flex items-center justify-end"
              style={{
                animation: `slideInFromRight 0.2s ease-out ${index * 0.05}s both`
              }}
            >
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="bg-background border border-border shadow-lg hover:shadow-xl h-10 px-3 rounded-full"
                      onClick={() => onQuickAction?.(action.id)}
                    >
                      <span className="mr-2">{action.icon}</span>
                      <span className="text-sm">{action.label}</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="left">
                    <p>{action.label}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          ))}
        </div>
      )}

      {/* Main FAB */}
      <AIFab 
        isOpen={isExpanded} 
        onClick={onClick} 
        hasUnreadMessages={hasUnreadMessages}
      />

      <style jsx>{`
        @keyframes slideInFromRight {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
}