import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Sparkles, MessageSquare, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { editorActions, editorUIState } from '@repo/shadcn-ui/state/editor';
import { useStore } from '@nanostores/react';
import { computed } from 'nanostores';

import lexaAIButtonBackground from "@/assets/lex-ai-button-bg.png"
interface AIFabProps {
  isOpen: boolean;
  onClick: () => void;
  hasUnreadMessages?: boolean;
  className?: string;
}

export function AIFab({ hasUnreadMessages = false, className }: AIFabProps) {

  const isOpen = useStore(computed(editorUIState, (state) => state.isAIPanelOpen));
  return (
    <Button variant={'ghost'}
      onClick={() => editorActions.setAIPanelOpen(true)}
      className={cn(
        "fixed bottom-6 p-0 m-0 overflow-hidden right-6 h-14 w-14 flex cursor-pointer rounded-md duration-300 transition-all hover:rounded-full shadow-lg hover:shadow-xl transition-all duration-200 z-40",
        "bg-gradient-to-br-from-primary-to-green-600-hover:from-primary/90-hover:to-green-600/90",
        "border-2 border-white/20 active:scale-95",
        "focus:outline-none focus:ring-4 focus:ring-primary/30",
        isOpen && "rotate-45 shadow-xl",
        className
      )}
      aria-label={isOpen ? "Close AI Assistant" : "Open AI Assistant"}
    >

      <img src={lexaAIButtonBackground.src} className='flex-1' loading="lazy" />
      <div className="absolute">
        {isOpen ? (
          <X className="h-6 w-6 text-white" />
        ) : (
          <>
            <Sparkles
              className={cn(
                "h-6 w-6 text-white hover:scale-110 transition-transform duration-200",
              )}
            />
            {hasUnreadMessages && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse" />
            )}
          </>
        )}
      </div>
    </Button>

  );
}
