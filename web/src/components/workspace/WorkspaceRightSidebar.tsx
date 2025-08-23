"use client"

import { Button } from '@/components/ui/button';
import { 
  MessageSquare,
  Library,
  MoreHorizontal,
  Trash2,
  FileText,
  Scale,
  Globe,
  Database
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarTrigger,
} from '@/components/ui/sidebar';

// Mock chat data for the right sidebar
const mockChats = [
  { id: '1', title: 'Real Estate legal info...', isActive: false },
  { id: '2', title: 'Research on traffic law', isActive: false },
  { id: '3', title: 'Draft contract', isActive: false },
  { id: '4', title: 'Case study on drugs...', isActive: false },
];

export const WorkspaceRightSidebar = () => {
  return (
    <div className="w-80 border-l border-gray-400 bg-[#E5E5E5] flex flex-col">
      <div className="px-4 border-b border-gray-400 h-14 flex items-center bg-[#E5E5E5] flex-shrink-0">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">Source</h2>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {/* Source Section */}
        <div className="p-6 pb-8 border-b border-gray-400">
          <div className="space-y-3">
            <Button variant="ghost" className="w-full justify-start gap-3 h-10">
              <FileText className="h-4 w-4" />
              Document Search
            </Button>
              
            <Button variant="ghost" className="w-full justify-start gap-3 h-10">
              <Scale className="h-4 w-4" />
              Legal Research
            </Button>
              
            <Button variant="ghost" className="w-full justify-start gap-3 h-10">
              <Globe className="h-4 w-4" />
              Web search
            </Button>
              
            <Button variant="ghost" className="w-full justify-start gap-3 h-10">
              <Database className="h-4 w-4" />
              Case Database
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
};