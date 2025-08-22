import { 
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { getAllChats } from '@/data/workspace/mock-chats';
import { 
  MessageSquare,
  Vault,
  Workflow,
  History,
  Library,
  HelpCircle,
  Plus
} from 'lucide-react';

const navigationItems = [
  { title: 'Assistant', icon: MessageSquare, active: true },
  { title: 'Vault', icon: Vault },
  { title: 'Workflows', icon: Workflow },
  { title: 'History', icon: History },
  { title: 'Library', icon: Library },
  { title: 'Guidance', icon: HelpCircle },
];

interface WorkspaceNavigationProps {
  side?: "left" | "right";
}

export const WorkspaceNavigation = ({ side = "left" }: WorkspaceNavigationProps) => {
  const chats = getAllChats();

  return (
    <Sidebar variant="inset" className="border-r">
      <SidebarHeader className="border-b p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Lexa</h2>
        </div>
        <Button 
          className="mt-3 w-full justify-start gap-2"
          variant="outline"
          onClick={() => window.location.href = '/chat'}
        >
          <Plus className="h-4 w-4" />
          Create
        </Button>
      </SidebarHeader>
      
      <SidebarContent>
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