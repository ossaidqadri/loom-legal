import React, { useState, useEffect } from 'react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { useStore } from '@nanostores/react';
import { $auth } from '@/state/auth';

interface CollaborationAvatarsProps {
  provider: HocuspocusProvider | null;
}

export function CollaborationAvatars({ provider }: CollaborationAvatarsProps) {
  const [connectedUsers, setConnectedUsers] = useState<any[]>([]);
  const { user: currentUser } = useStore($auth);

  useEffect(() => {
    if (!provider?.awareness) return;

    const updateUsers = () => {
      const states = Array.from(provider.awareness.getStates().values());
      const users = states
        .filter(state => state.user && state.user.id !== currentUser?.id) // Exclude current user
        .map(state => state.user);
      setConnectedUsers(users);
    };

    provider.awareness.on('change', updateUsers);
    updateUsers();

    return () => {
      provider.awareness.off('change', updateUsers);
    };
  }, [provider, currentUser?.id]);

  if (connectedUsers.length === 0) return null;

  return (
    <div className="fixed right-4 top-1/2 -translate-y-1/2 z-20 space-y-2">
      <TooltipProvider>
        {connectedUsers.slice(0, 5).map((user, index) => (
          <Tooltip key={user.id || index}>
            <TooltipTrigger asChild>
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium text-white shadow-lg border-2 border-white hover:scale-110 transition-transform cursor-pointer"
                style={{ backgroundColor: user.color || '#666' }}
              >
                {user.name?.charAt(0)?.toUpperCase() || '?'}
              </div>
            </TooltipTrigger>
            <TooltipContent side="left">
              <p>{user.name || 'Anonymous'}</p>
            </TooltipContent>
          </Tooltip>
        ))}
        {connectedUsers.length > 5 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium shadow-lg border-2 border-white hover:scale-110 transition-transform cursor-pointer">
                +{connectedUsers.length - 5}
              </div>
            </TooltipTrigger>
            <TooltipContent side="left">
              <p>{connectedUsers.length - 5} more users</p>
            </TooltipContent>
          </Tooltip>
        )}
      </TooltipProvider>
    </div>
  );
}