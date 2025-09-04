import { MessageSquare, Plus, Search, Settings, FileText, Sparkles } from "lucide-react"
import { SidebarMenuButton, SidebarMenu, SidebarMenuItem, SidebarGroup, SidebarGroupLabel, SidebarGroupContent } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "../../ui/checkbox"
import { Label } from "../../ui/label"

export interface AIPanelProps { }

const RecentChats = () => {
    const chats = [
        {
            id: 'uuid-1',
            isActive: true,
            title: 'Creating Lexa the ultimate AI client',
            timestamp: '2m ago'
        },
        {
            id: 'uuid-2',
            isActive: false,
            title: 'React component optimization',
            timestamp: '1h ago'
        },
        {
            id: 'uuid-3',
            isActive: false,
            title: 'Database schema design',
            timestamp: '3h ago'
        },
        {
            id: 'uuid-4',
            isActive: false,
            title: 'API integration help',
            timestamp: '1d ago'
        },
        {
            id: 'uuid-5',
            isActive: false,
            title: 'TypeScript best practices',
            timestamp: '2d ago'
        }
    ]

    return (
        <SidebarMenu>
            {chats.map((chat) => (
                <SidebarMenuItem key={chat.id}>
                    <SidebarMenuButton
                        tooltip={chat.title}
                        asChild
                        isActive={chat.isActive}
                        className="h-auto p-3"
                    >
                        <a href={`/chat?id=${chat.id}`} className="flex items-start gap-3">
                            <MessageSquare className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{chat.title}</p>
                                <p className="text-xs text-muted-foreground">{chat.timestamp}</p>
                            </div>
                        </a>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            ))}
        </SidebarMenu>
    )
}

export const AIPanel = (props: AIPanelProps) => {
    return (
        <div className="w-80 h-full rounded-xl-bg-background-border-l-border-border flex flex-col">
            {/* Header */}
            <div className="p-2 border-b-border-border">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                    <div className="relative border rounded-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search conversations..."
                        className="pl-9 h-9 text-sm"
                    />
                </div>

                        {/* <div className="w-8 h-8 bg-gradient-to-br from-primary to-green-600 rounded-lg flex items-center justify-center">
                            <Sparkles className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <h2 className="text-sm font-semibold">Ask Lexa</h2>
                            <p className="text-xs text-muted-foreground">v5.0</p>
                        </div> */}
                    </div>
                    <Button size="icon" variant="ghost" className="w-8 h-8 rounded-full">
                        <Settings className="w-4 h-4" />
                    </Button>
                </div>
            </div>

            {/* Search
            <div className="p-2 pb-2">
                <div className="relative border rounded-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search conversations..."
                        className="pl-9 h-9 text-sm"
                    />
                </div>
            </div> */}

            {/* Chat List */}
            <div className="flex-1 overflow-hidden">
                <ScrollArea className="h-full">
                    <div className=" pb-4">
                        <SidebarGroup className="py-2">
                            <SidebarGroupLabel className="text-xs font-medium text-muted-foreground px-2 mb-2">
                                Recent Conversations
                            </SidebarGroupLabel>
                            <SidebarGroupContent>
                                <RecentChats />
                            </SidebarGroupContent>
                        </SidebarGroup>

                        {/* <Separator className="my-4" /> */}

                        <SidebarGroup className="py-2">
                            <SidebarGroupLabel className="text-xs font-medium text-muted-foreground px-2 mb-2">
                                Sources
                            </SidebarGroupLabel>
                            <SidebarGroupContent>
                                <SidebarMenu>
                                    <SidebarMenuItem>
                                        <SidebarMenuButton asChild className="p-2">
                                            <div className="flex items-start gap-2">
                                                <Checkbox id="terms-2" defaultChecked />
                                                <div className="grid gap-2">
                                                    <Label htmlFor="terms-2">Accept terms and conditions</Label>
                                                    <p className="text-muted-foreground text-sm">
                                                        By clicking this checkbox, you agree to the terms and conditions.
                                                    </p>
                                                </div>
                                            </div>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>
                    </div>
                </ScrollArea>
            </div>
        </div>
    )
}