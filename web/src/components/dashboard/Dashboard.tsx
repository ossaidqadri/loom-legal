import { AppSidebar } from "@/components/dashboard/app-sidebar"
import { SiteHeader } from "@/components/dashboard/header"
import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar"

interface PageProps {
  children: React.ReactNode | React.ReactNode[];
  hideSearch?: boolean;
}

export default function Page({ children, hideSearch = false }: PageProps) {
    return (
        <SidebarProvider
            style={
                {
                    "--sidebar-width": "calc(var(--spacing) * 72)",
                    "--header-height": "calc(var(--spacing) * 12)",
                } as React.CSSProperties
            }
        >
            <AppSidebar variant="inset" />
            <SidebarInset className="overflow-hidden border">
                <SiteHeader hideSearch={hideSearch} />
                <div className="overflow-y-auto w-full h-[calc(100vh-var(--header-height))] -scrollbar-hide">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider >
    )
}
