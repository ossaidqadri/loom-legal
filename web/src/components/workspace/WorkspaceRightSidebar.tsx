"use client"

import { Button } from '@/components/ui/button';
import { 
  Upload,
  MessageSquare,
  Library,
  MoreHorizontal,
  Trash2
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Mock chat data for the right sidebar
const mockChats = [
  { id: '1', title: 'Real Estate legal info...', isActive: false },
  { id: '2', title: 'Research on traffic law', isActive: false },
  { id: '3', title: 'Draft contract', isActive: false },
  { id: '4', title: 'Case study on drugs...', isActive: false },
];

export const WorkspaceRightSidebar = () => {
  return (
    <div className="w-80 h-full border-l bg-background flex flex-col">
      <div className="p-6 border-b">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">Menu</h2>
          <MoreHorizontal className="h-5 w-5 text-muted-foreground ml-auto" />
        </div>
      </div>
      
      <div className="p-6 flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {/* Menu Actions */}
        <div className="mb-6">
          <div className="space-y-3">
            <Button variant="ghost" className="w-full justify-start gap-3 h-10">
              <Upload className="h-4 w-4" />
              Upload File
            </Button>
              
            <Button variant="ghost" className="w-full justify-start gap-3 h-10">
              <MessageSquare className="h-4 w-4" />
              New Chat
            </Button>
              
            <Button variant="ghost" className="w-full justify-start gap-3 h-10">
              <Library className="h-4 w-4" />
              Library
            </Button>
          </div>
        </div>

        {/* Chats Section */}
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-3">
            Chats
          </h3>
          <div className="space-y-1">
            {mockChats.map((chat) => (
              <div key={chat.id} className="group flex items-center justify-between w-full p-2 rounded-md hover:bg-accent/50 transition-colors">
                <Button variant="ghost" className="flex-1 justify-start h-auto p-0 font-normal">
                  <MessageSquare className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span className="truncate text-sm">{chat.title}</span>
                </Button>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <MoreHorizontal className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem className="text-destructive">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};