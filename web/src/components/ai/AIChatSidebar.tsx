import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PlusIcon, MessageCircleIcon, MoreHorizontalIcon, EditIcon, TrashIcon } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ChatItem {
  id: string;
  title: string;
  timestamp: Date;
  preview: string;
}

interface AIChatSidebarProps {
  onNewChat: () => void;
  onSelectChat: (chatId: string) => void;
  currentChatId?: string;
}

export const AIChatSidebar = ({ onNewChat, onSelectChat, currentChatId }: AIChatSidebarProps) => {
  const [chats, setChats] = useState<ChatItem[]>([
    {
      id: '1',
      title: 'Legal Case Analysis',
      timestamp: new Date(),
      preview: 'I need help analyzing a contract dispute case...'
    },
    {
      id: '2',
      title: 'Contract Review Help',
      timestamp: new Date(Date.now() - 86400000), // 1 day ago
      preview: 'Can you help me review this employment contract?'
    },
    {
      id: '3',
      title: 'Statute Research',
      timestamp: new Date(Date.now() - 172800000), // 2 days ago
      preview: 'What are the latest updates on data protection laws?'
    },
    {
      id: '4',
      title: 'Document Drafting',
      timestamp: new Date(Date.now() - 259200000), // 3 days ago
      preview: 'Help me draft a non-disclosure agreement...'
    },
    {
      id: '5',
      title: 'Property Law Query',
      timestamp: new Date(Date.now() - 345600000), // 4 days ago
      preview: 'Questions about property transfer regulations'
    },
    {
      id: '6',
      title: 'Corporate Compliance',
      timestamp: new Date(Date.now() - 432000000), // 5 days ago
      preview: 'Need guidance on corporate governance compliance'
    },
    {
      id: '7',
      title: 'IP Rights Consultation',
      timestamp: new Date(Date.now() - 518400000), // 6 days ago
      preview: 'Intellectual property protection strategies'
    },
    {
      id: '8',
      title: 'Employment Law Issues',
      timestamp: new Date(Date.now() - 604800000), // 1 week ago
      preview: 'Workplace harassment policy development'
    },
    {
      id: '9',
      title: 'Tax Law Research',
      timestamp: new Date(Date.now() - 1209600000), // 2 weeks ago
      preview: 'Corporate tax implications for merger'
    },
    {
      id: '10',
      title: 'Criminal Defense Strategy',
      timestamp: new Date(Date.now() - 1814400000), // 3 weeks ago
      preview: 'Defense approach for white-collar crime case'
    },
    {
      id: '11',
      title: 'Family Law Mediation',
      timestamp: new Date(Date.now() - 2419200000), // 4 weeks ago
      preview: 'Child custody arrangement negotiations'
    },
    {
      id: '12',
      title: 'Immigration Legal Help',
      timestamp: new Date(Date.now() - 3024000000), // 5 weeks ago
      preview: 'Visa application process and requirements'
    }
  ]);

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const handleDeleteChat = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setChats(prev => prev.filter(chat => chat.id !== chatId));
  };

  const handleRenameChat = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    // For now, just log - in real implementation would open rename dialog
    console.log('Rename chat:', chatId);
  };

  return (
    <div className="flex h-full w-80 flex-col border-r bg-neutral-200">
      {/* Header */}
      <div className="flex items-center justify-between border-b p-4">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">Lexa</h2>
        </div>
        <Button
          onClick={onNewChat}
          size="sm"
          variant="ghost"
          className="h-8 w-8 p-0"
        >
          <PlusIcon className="h-4 w-4" />
        </Button>
      </div>

      {/* New Chat Button */}
      <div className="p-2 border-b">
        <Button
          onClick={onNewChat}
          variant="ghost"
          className="w-full justify-start font-normal"
        >
          <PlusIcon className="mr-2 h-4 w-4" />
          New chat
        </Button>
      </div>

      {/* Navigation */}
      <div className="px-3 py-2 border-b">
        <div className="space-y-1">
          <Button variant="ghost" className="w-full justify-start font-normal text-sm">
            <MessageCircleIcon className="mr-2 h-4 w-4" />
            Chats
          </Button>
        </div>
      </div>

      {/* Recent Chats */}
      <div className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
        Recents
      </div>
      
      <ScrollArea className="flex-1">
        <div className="px-2 space-y-1">
          {chats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => onSelectChat(chat.id)}
              className={`group relative flex cursor-pointer items-center rounded-md px-2 py-2 text-sm hover:bg-accent transition-colors ${
                currentChatId === chat.id ? 'bg-accent' : ''
              }`}
            >
              <div className="flex-1 min-w-0 truncate">
                {chat.title}
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <MoreHorizontalIcon className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={(e) => handleRenameChat(chat.id, e)}>
                    <EditIcon className="h-4 w-4 mr-2" />
                    Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={(e) => handleDeleteChat(chat.id, e)}
                    className="text-destructive"
                  >
                    <TrashIcon className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="border-t p-4">
        <div className="flex items-center">
          <span className="text-sm text-muted-foreground">Lexa Legal</span>
        </div>
      </div>
    </div>
  );
};