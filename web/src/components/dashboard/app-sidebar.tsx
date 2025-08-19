import * as React from "react"
import {
  IconHome,
  IconBookmark,
  IconMessageCircle,
  IconScale,
  IconBook,
  IconQuestionMark,
  IconFile,
  IconFolder,
  IconUser,
  IconShield,
  IconFileText,
} from "@tabler/icons-react"

import { NavMain } from "@/components/dashboard/nav-main"
import { NavUser } from "@/components/dashboard/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Home",
      url: "/dashboard",
      icon: IconHome,
      isActive: true,
    },
    {
      title: "Saved",
      url: "#",
      icon: IconBookmark,
      badge: "24",
    },
  ],
  lexaEssentials: [
    {
      title: "Chatbot",
      url: "#",
      icon: IconMessageCircle,
    },
    {
      title: "Judgements",
      url: "#",
      icon: IconScale,
    },
    {
      title: "Statutes",
      url: "#",
      icon: IconBook,
    },
    {
      title: "Quizzes",
      url: "#",
      icon: IconQuestionMark,
    },
  ],
  documents: [
    {
      name: "Files",
      url: "#",
      icon: IconFile,
    },
    {
      name: "Folders",
      url: "#",
      icon: IconFolder,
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

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar 
      collapsible="icon" 
      {...props}
      style={{ backgroundColor: 'oklch(95.72% 0.011 211.04)' }}
      className="border-r-0"
    >
      <SidebarHeader style={{ backgroundColor: 'oklch(95.72% 0.011 211.04)' }}>
        <SidebarMenu> 
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="#">
                <span className="text-lg font-semibold">Lexa</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent 
        className="flex flex-col overflow-y-auto scrollbar-hide"
        style={{ backgroundColor: 'oklch(95.72% 0.011 211.04)' }}
      >
        <NavMain items={data.navMain} />
        
        <div className="px-3 flex-1">
          <Accordion type="multiple" defaultValue={["essentials", "documents", "settings"]} className="w-full">
            <AccordionItem value="essentials" className="border-none">
              <AccordionTrigger className="text-sm font-medium text-muted-foreground py-2 px-0 hover:no-underline">
                Lexa Essentials
              </AccordionTrigger>
              <AccordionContent className="pb-2">
                <div className="space-y-1">
                  {data.lexaEssentials.map((item) => (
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

            <AccordionItem value="documents" className="border-none">
              <AccordionTrigger className="text-sm font-medium text-muted-foreground py-2 px-0 hover:no-underline">
                Documents
              </AccordionTrigger>
              <AccordionContent className="pb-2">
                <div className="space-y-1">
                  {data.documents.map((item) => (
                    <SidebarMenuButton key={item.name} asChild className="w-full justify-start">
                      <a href={item.url}>
                        <item.icon className="w-4 h-4" />
                        <span>{item.name}</span>
                      </a>
                    </SidebarMenuButton>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="settings" className="border-none">
              <AccordionTrigger className="text-sm font-medium text-muted-foreground py-2 px-0 hover:no-underline">
                Settings
              </AccordionTrigger>
              <AccordionContent className="pb-2">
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
      <SidebarFooter style={{ backgroundColor: 'oklch(95.72% 0.011 211.04)' }}>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  )
}
