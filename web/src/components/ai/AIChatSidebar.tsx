import { useState, useRef, useEffect } from 'react';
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
  onRenameChat: (chatId: string, newTitle: string) => void;
  onDeleteChat: (chatId: string) => void;
  chats: ChatItem[];
  currentChatId?: string;
}

export const AIChatSidebar = ({ onNewChat, onSelectChat, onRenameChat, onDeleteChat, chats, currentChatId }: AIChatSidebarProps) => {
  const [localChats, setLocalChats] = useState<ChatItem[]>(chats);
  
  // Update local chats when props change
  useEffect(() => {
    setLocalChats(chats);
  }, [chats]);

  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingChatId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingChatId]);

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
    onDeleteChat(chatId);
  };

  const handleRenameChat = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const chat = localChats.find(c => c.id === chatId);
    if (chat) {
      setEditingChatId(chatId);
      setEditingTitle(chat.title);
    }
  };

  const handleSaveRename = (chatId: string) => {
    if (editingTitle.trim()) {
      const newTitle = editingTitle.trim();
      // Update local state immediately for responsive UI
      setLocalChats(prev => prev.map(chat => 
        chat.id === chatId 
          ? { ...chat, title: newTitle }
          : chat
      ));
      // Notify parent component about the rename
      onRenameChat(chatId, newTitle);
    }
    setEditingChatId(null);
    setEditingTitle('');
  };

  const handleCancelRename = () => {
    setEditingChatId(null);
    setEditingTitle('');
  };

  const handleKeyDown = (e: React.KeyboardEvent, chatId: string) => {
    if (e.key === 'Enter') {
      handleSaveRename(chatId);
    } else if (e.key === 'Escape') {
      handleCancelRename();
    }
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
          {localChats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => editingChatId !== chat.id && onSelectChat(chat.id)}
              className={`group relative flex cursor-pointer items-center rounded-md px-2 py-2 text-sm hover:bg-accent transition-colors ${
                currentChatId === chat.id ? 'bg-accent' : ''
              }`}
            >
              <div className="flex-1 min-w-0">
                {editingChatId === chat.id ? (
                  <input
                    ref={editInputRef}
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, chat.id)}
                    onBlur={() => handleSaveRename(chat.id)}
                    className="w-full bg-transparent border-none outline-none text-sm p-0 m-0"
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <div className="truncate">
                    {chat.title}
                  </div>
                )}
              </div>
              
              {editingChatId !== chat.id && (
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
              )}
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