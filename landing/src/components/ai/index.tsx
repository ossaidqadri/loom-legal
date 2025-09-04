import { AppSidebar } from "@/components/ai/navigation/app-sidebar"
import { SiteHeader } from "@/components/ai/header"
import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar"
import { AIPanel } from "./navigation/ai-panel";

interface PageProps {
    children: React.ReactNode | React.ReactNode[];
    hideSearch?: boolean;
    pathname: string,
}
const models = [
    { id: 'gpt-4o', name: 'GPT-4o' },
    { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet' },
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro' },
    { id: 'llama-3.1-70b', name: 'Llama 3.1 70B' },
];

export default function HomePage({ children, pathname, hideSearch = false }: PageProps) {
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
            <SidebarInset className="overflow-hidden border">
                <SiteHeader selectedModel={models[0].id}
                    models={models}
                    onReset={() => { }}
                />
                <div className="w-full h-[calc(100vh-var(--header-height))] overflow-y-auto scrollbar-hide flex items-center">
                        {children}
                    {/* <div className="px-2 h-full py-2 border bg-neutral-200"> */}

                        <AIPanel />
                    {/* </div> */}
                </div>
            </SidebarInset>
        </SidebarProvider >
    )
}
