import { SiteHeader } from "@/components/home/header";
import { AppSidebar } from "@/components/home/navigation/app-sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

interface PageProps {
  children: React.ReactNode | React.ReactNode[];
  hideSearch?: boolean;
  pathname: string;
  folderId?: string;
  isEditorPage?: boolean;
  editorHeaderContent?: React.ReactNode; // For editor page: title row content
}

export default function HomePage({
  children,
  pathname,
  hideSearch = false,
  isEditorPage = false,
  editorHeaderContent,
  ...props
}: PageProps) {
  // Use larger header only for home page
  const isHomePage = pathname === "/home";
  const headerHeight = isHomePage
    ? "calc(var(--spacing) * 14)"
    : "calc(var(--spacing) * 12)";

  return (
    <SidebarProvider
      defaultOpen={!isEditorPage}
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 78)",
          "--header-height": headerHeight,
        } as React.CSSProperties
      }
    >
      <AppSidebar pathname={pathname} {...props} variant="floating" />
      <SidebarInset className="overflow-hidden">
        <div className="px-2 pr-4">
          <SiteHeader
            hideSearch={hideSearch}
            isEditorPage={isEditorPage}
            editorHeaderContent={editorHeaderContent}
          />
          <ScrollArea className="w-full rounded-2xl overflow-hidden pb-4 h-[calc(100vh-var(--header-height))]">
            <div className="bg-neutral-200 rounded-2xl pb-4">
              <div className="w-full h-2" />
              <div>{children}</div>
            </div>
          </ScrollArea>
        </div>
      </SidebarInset>
    </SidebarProvider >
  );
}
