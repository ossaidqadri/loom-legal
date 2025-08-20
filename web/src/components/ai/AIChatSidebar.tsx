import * as React from "react"
import { useState, useRef, useEffect } from 'react';
import { IconPlus, IconMessageCircle, IconDots, IconEdit, IconTrash, IconHome, IconUser, IconShield, IconFileText } from '@tabler/icons-react';
import { NavUser } from "@/components/dashboard/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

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

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: IconHome,
    },
  ],
  aiTools: [
    {
      title: "New Chat",
      url: "#",
      icon: IconPlus,
    },
  ],
  settings: [
    {
      title: "Account",
      url: "#",
      icon: IconUser,
    },
    {
      title: "Privacy Policy",
      url: "#",
      icon: IconShield,
    },
    {
      title: "Terms & Conditions",
      url: "#",
      icon: IconFileText,
    },
  ],
}

export const AIChatSidebar = ({ onNewChat, onSelectChat, onRenameChat, onDeleteChat, chats, currentChatId, ...props }: AIChatSidebarProps & React.ComponentProps<typeof Sidebar>) => {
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
      setLocalChats(prev => prev.map(chat => 
        chat.id === chatId 
          ? { ...chat, title: newTitle }
          : chat
      ));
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
    <Sidebar
      collapsible="offcanvas"
      {...props}
      className="border-r-0 bg-neutral-200"
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="#">
                <span className="text-lg font-semibold">Lexa AI</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="flex flex-col overflow-y-auto scrollbar-hide">
        {/* Navigation */}
        <div className="px-2">
          <SidebarMenu>
            {data.navMain.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild>
                  <a href={item.url}>
                    <item.icon className="w-4 h-4" />
                    <span>{item.title}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </div>

        <div className="px-2 flex-1">
          <Accordion type="multiple" defaultValue={["ai-tools", "chats", "settings"]} className="w-full">
            <AccordionItem value="ai-tools" className="border-none">
              <AccordionTrigger className="text-sm font-medium text-muted-foreground py-2 px-0 hover:no-underline">
                AI Tools
              </AccordionTrigger>
              <AccordionContent className="px-0 pb-2">
                <div className="space-y-1">
                  <SidebarMenuButton onClick={onNewChat} className="w-full justify-start">
                    <IconPlus className="w-4 h-4" />
                    <span>New Chat</span>
                  </SidebarMenuButton>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="chats" className="border-none">
              <AccordionTrigger className="text-sm font-medium text-muted-foreground py-2 px-0 hover:no-underline">
                Recent Chats
              </AccordionTrigger>
              <AccordionContent className="px-0 pb-2">
                <div className="space-y-1">
                  {localChats.map((chat) => (
                    <div
                      key={chat.id}
                      onClick={() => editingChatId !== chat.id && onSelectChat(chat.id)}
                      className={`group relative flex cursor-pointer items-center rounded-md px-2 py-2 text-sm hover:bg-accent transition-colors ${
                        currentChatId === chat.id ? 'bg-accent' : ''
                      }`}
                    >
                      <IconMessageCircle className="w-4 h-4 mr-2 flex-shrink-0" />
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
                              <IconDots className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={(e) => handleRenameChat(chat.id, e)}>
                              <IconEdit className="h-4 w-4 mr-2" />
                              Rename
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={(e) => handleDeleteChat(chat.id, e)}
                              className="text-destructive"
                            >
                              <IconTrash className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="settings" className="border-none">
              <AccordionTrigger className="text-sm font-medium text-muted-foreground py-2 px-0 hover:no-underline">
                Settings
              </AccordionTrigger>
              <AccordionContent className="px-0 pb-2">
                <div className="space-y-1">
                  {data.settings.map((item) => (
                    <SidebarMenuButton key={item.title} asChild className="w-full justify-start">
                      <a href={item.url}>
                        <item.icon className="w-4 h-4" />
                        <span>{item.title}</span>
                      </a>
                    </SidebarMenuButton>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
};