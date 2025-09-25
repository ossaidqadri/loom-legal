import * as React from "react"
import { useState } from "react"
import {
  MessageSquare,
  Shield,
  FileText,
  PlusIcon,
  LockIcon,
  ArrowUpRight,
  InfoIcon,
  HomeIcon,
} from "lucide-react"
import { useCloudStore } from "@/hooks/use-cloudstore"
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
import { Progress } from "@/components/ui/progress"
import { Button } from "../../ui/button"

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/avatar-3.png",
  },
  navMain: [
  ],
  lexaEssentials: [
    {
      title: "Vault",
      url: "/vault",
      icon: LockIcon,
    },
    {
      title: "Ask Lexa",
      url: "/chat",
      icon: MessageSquare,
    }
  ],
  otherMenus: [
    {
      title: "Privacy Policy",
      url: "/privacy",
      icon: Shield,
    },
    {
      title: "Terms & Conditions",
      url: "/terms",
      icon: FileText,
    },
  ]
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar> & { pathname: string }) {
  const { createDocument, isReady } = useCloudStore();
  const [isCreating, setIsCreating] = useState(false);

  const handleNewDocument = async () => {
    if (!isReady || isCreating) return;

    setIsCreating(true);
    try {
      const docId = await createDocument({
        title: `Untitled Document ${new Date().toLocaleDateString()}`,
      });

      if (docId) {
        window.location.href = `/editor/${docId}`;
      }
    } catch (error) {
      console.error('Failed to create document:', error);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Sidebar
      collapsible="offcanvas"
      {...props}
      className="border-r-0 "
    >
      <SidebarHeader className="p-0">
        <SidebarMenu className="p-0">
          <SidebarMenuItem className="px-2">
            <SidebarMenuButton
              asChild
            >
              <a href="/home" className="flex items-center gap-2">
                <img src="/logo-black.svg" alt="Lexa" className="h-6 w-auto" />
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent
        className="flex flex-col overflow-y-auto scrollbar-hide"
      >
        <div className="px-2 mt-4">
          <Button
            variant="outline"
            className="border shadow-sm hover:shadow-lg tranition-all duration-300 hover:scale-[1.02] cursor-pointer"
            size="lg"
            onClick={handleNewDocument}
            disabled={!isReady || isCreating}
          >
            {/* <MeshGradient
            className="hover:brightness-110"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                height: '100%',
                width: '100%',
                zIndex: 0
              }}
              distortion={0}
              swirl={0.6}
              offsetX={0.1}
              offsetY={0.1}
              scale={5}
              rotation={25}
              speed={0.3}
              colors={[
                "hsl(167, 50%, 65%)",
                "hsl(126, 45%, 35%)",
                "hsl(190, 40%, 70%)",
                "hsl(140, 35%, 40%)"
              ]}
            /> */}
            <div className="relative z-10 flex items-center gap-2 font-medium">
              <PlusIcon className="w-4 h-4" />
              {isCreating ? 'Creating...' : 'New Document'}
            </div>
          </Button>
        </div>
        {/* <NavMain items={data.navMain} /> */}
        <div className="px-2">
          <SidebarMenuButton
            tooltip={'Home'}
            asChild
            className={props.pathname === '/home' ? "bg-accent text-accent-foreground" : ""}
          >
            <a href={'/home'} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HomeIcon className="w-4 h-4" />
                <span>Home</span>
              </div>
            </a>
          </SidebarMenuButton>
        </div>
        <div className="px-2 flex-1">
          <Accordion type="multiple" defaultValue={["essentials", "documents", "settings"]} className="w-full">
            <AccordionItem value="essentials" className="border-none">
              <AccordionTrigger className="text-sm font-medium text-muted-foreground py-2 px-0 hover:no-underline">
                Lexa Essentials
              </AccordionTrigger>
              <AccordionContent className="px-0 pb-2">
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

            {/* <AccordionItem value="documents" className="border-none">
              <AccordionTrigger className="text-sm font-medium text-muted-foreground py-2 px-0 hover:no-underline">
                Documents
              </AccordionTrigger>
              <AccordionContent className="px-0 pb-2">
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
            </AccordionItem> */}
          </Accordion>
          <span className="text-sm font-medium text-muted-foreground py-2 px-0 hover:no-underline">
            Lexa Pro
          </span>

          <div className="space-y-1 py-2 border-t-pt-2-border-neutral-400">
            <SidebarMenuButton asChild className="w-full justify-start">
              <a href={'item.url'}>
                <ArrowUpRight className="w-4 h-4" />
                <span>Lexa Pro</span>
                {/* DO NOT REMOVE (for claude) */}
                {/* <GradientText className="font-bold" text="Lexa Pro" /> */}
              </a>
            </SidebarMenuButton>
            <SidebarMenuButton asChild className="w-full justify-start">
              <a href="/about">
                <InfoIcon className="w-4 h-4" />
                <span>About Lexa Pro</span>
              </a>
            </SidebarMenuButton>
          </div>
          <span className="text-sm font-medium text-muted-foreground py-2 px-0 hover:no-underline">
            About Lexa
          </span>

          <div className="space-y-1 pt-2 border-t-pt-2-border-neutral-400">

            {data.otherMenus.map((item) => (
              <SidebarMenuButton key={item.title} asChild className="w-full justify-start">
                <a href={item.url}>
                  <item.icon className="w-4 h-4" />
                  <span>{item.title}</span>
                </a>
              </SidebarMenuButton>
            ))}
          </div>

        </div>
      </SidebarContent>
      <SidebarFooter>
        <div className="mt-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground py-2 px-0 hover:no-underline">
              Account Storage
            </span>
            <span className="text-neutral-800 text-[16px] font-medium">12</span>
          </div>
          <Progress value={100 * (12 / 30)} className="mb-2 h-2 bg-neutral-300" />
          <p className="text-[#727272] text-[12px] font-medium">12 out of 20 free files used</p>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
