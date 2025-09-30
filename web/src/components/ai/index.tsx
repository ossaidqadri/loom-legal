import { AppSidebar } from "@/components/home/navigation/app-sidebar"
import { SiteHeader } from "@/components/ai/header"
import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar"
import { AIPanel } from "./navigation/ai-panel";
import { useStore } from '@nanostores/react';
import { $isRightSidebarOpen } from '@/state/ai-chat';

interface PageProps {
    children: React.ReactNode | React.ReactNode[];
    hideSearch?: boolean;
    pathname: string;
    chatId?: string | number;
}
const models = [
    { id: 'gpt-4o', name: 'GPT-4o' },
    { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet' },
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro' },
    { id: 'llama-3.1-70b', name: 'Llama 3.1 70B' },
];

export default function HomePage({ children, pathname, hideSearch = false, chatId }: PageProps) {
    const isRightSidebarOpen = useStore($isRightSidebarOpen);

    return (
        <SidebarProvider
            style={
                {
                    "--sidebar-width": "calc(var(--spacing) * 72)",
                    "--header-height": "calc(var(--spacing) * 12)",
                } as React.CSSProperties
            }
        >
            <AppSidebar pathname={pathname} variant="inset" />
            <SidebarInset className="overflow-hidden border flex flex-col">
                <div className="flex flex-1 h-screen">
                    {/* Main Chat Area with Header */}
                    <div className="flex-1 h-full flex flex-col">
                        <SiteHeader chatId={chatId} />
                        <div className="flex-1 h-[calc(100vh-var(--header-height))]">
                            {children}
                        </div>
                    </div>
                    {/* Right Panel */}
                    {isRightSidebarOpen && (
                        <div className="flex-shrink-0 border-l-2 border-border/60 bg-muted/10 rounded-tl-lg transition-all duration-300">
                            <AIPanel chatId={chatId} />
                        </div>
                    )}
                </div>
            </SidebarInset>
        </SidebarProvider >
    )
}
