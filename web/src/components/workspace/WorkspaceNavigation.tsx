import { 
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { getAllChats } from '@/data/workspace/mock-chats';
import { 
  MessageSquare,
  FileText,
  Workflow,
  History,
  Library,
  HelpCircle,
  Plus
} from 'lucide-react';

const navigationItems = [
  { title: 'Assistant', icon: MessageSquare, active: true },
  { title: 'Document', icon: FileText },
];

interface WorkspaceNavigationProps {
  side?: "left" | "right";
}

export const WorkspaceNavigation = ({ side = "left" }: WorkspaceNavigationProps) => {
  const chats = getAllChats();

  return (
    <Sidebar variant="sidebar" className="border-r border-gray-400 bg-[#E5E5E5]" collapsible="icon">
      <div className="px-4 border-b border-gray-400 h-14 flex items-center bg-[#E5E5E5] flex-shrink-0">
        <div className="flex items-center justify-between w-full">
          <a href="/dashboard" className="text-lg font-semibold text-foreground hover:text-primary transition-colors">
            Lexa
          </a>
        </div>
      </div>
      
      <SidebarContent>
        {/* Create Button */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild
                  className="w-full justify-start gap-3"
                >
                  <button onClick={() => window.location.href = '/chat'}>
                    <Plus className="h-4 w-4" />
                    <span>Create</span>
                  </button>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Navigation Items */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild
                    isActive={item.active}
                    className="w-full justify-start gap-3"
                  >
                    <button>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Recent Chats */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs text-muted-foreground px-2 py-1">
            Recent Chats
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {chats.map((chat) => (
                <SidebarMenuItem key={chat.id}>
                  <SidebarMenuButton 
                    asChild
                    className="w-full justify-start gap-3"
                  >
                    <a href={`/chat/${chat.id}`}>
                      <MessageSquare className="h-4 w-4" />
                      <span className="truncate text-sm">{chat.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};