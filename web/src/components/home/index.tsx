import { AppSidebar } from "@/components/home/navigation/app-sidebar"
import { SiteHeader } from "@/components/home/header"
import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar"

interface PageProps {
  children: React.ReactNode | React.ReactNode[];
  hideSearch?: boolean;
  pathname: string,
  folderId?: string,
  isEditorPage?: boolean,
  editorHeaderContent?: React.ReactNode, // For editor page: title row content
}

export default function HomePage({ children, pathname, hideSearch = false, isEditorPage = false, editorHeaderContent, ...props }: PageProps) {
    return (
        <SidebarProvider
            defaultOpen={!isEditorPage}
            style={
                {
                    "--sidebar-width": "calc(var(--spacing) * 72)",
                    "--header-height": "calc(var(--spacing) * 12)",
                } as React.CSSProperties
            }
        >
            <AppSidebar pathname={pathname} {...props} variant="inset" />
            <SidebarInset className="overflow-hidden border">
                <SiteHeader hideSearch={hideSearch} isEditorPage={isEditorPage} editorHeaderContent={editorHeaderContent} />
                <div className="w-full h-[calc(100vh-var(--header-height))] overflow-y-auto scrollbar-hide">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
