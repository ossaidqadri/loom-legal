'use client';

import { useStore } from "@nanostores/react";
import { useMemo } from "react";
import { AppSearch } from "@/components/home/navigation/app-search";
import { NotificationsPopover } from "@/components/home/notifications-popover"; // TEMP DISABLED: Returns null, see component file
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { UserAvatar } from "@/components/ui/user-avatar";
import { useIsMobile } from "@/hooks/use-mobile";
import { useScroll } from "@/hooks/use-scroll";
import { cn } from "@/lib/utils";
import { $auth } from "@/state/auth";
import { $isSearching, $searchOpen } from "@/state/search";
import { $settingsState, openSettingsDialog } from "@/state/settings-dialog";
import { editorUIState } from "@/state/editor";

interface SiteHeaderProps {
  hideSearch?: boolean;
  isEditorPage?: boolean;
  editorHeaderContent?: React.ReactNode;
}

export function SiteHeader({
  hideSearch = false,
  isEditorPage = false,
  editorHeaderContent,
}: SiteHeaderProps) {
  const searchOpen = useStore($searchOpen);
  const isSearching = useStore($isSearching);
  const { user: currentUser } = useStore($auth);
  const settings = useStore($settingsState);
  const isMobile = useIsMobile();
  const { isScrolled } = useScroll();

  // For editor pages, track sidebar state to apply margin
  // Must use same calculation as editor to keep them synced
  const editorUI = useStore(editorUIState);
  const sidebarMargin = useMemo(() => {
    if (!isEditorPage) return "";

    const sigsOpen = editorUI.isSignatureSidebarOpen ? 1 : 0;
    const commentsOpen = editorUI.isCommentsSidebarOpen ? 1 : 0;
    const aiOpen = editorUI.isAIPanelOpen ? 1 : 0;
    const totalOpen = sigsOpen + commentsOpen + aiOpen;

    if (totalOpen === 0) return "mr-0";
    if (totalOpen === 1) return "mr-80"; // 320px
    if (totalOpen === 2) return "mr-[640px]"; // 640px
    return "mr-[960px]"; // 960px (all 3 sidebars)
  }, [isEditorPage, editorUI.isSignatureSidebarOpen, editorUI.isCommentsSidebarOpen, editorUI.isAIPanelOpen]);

  // Hide sidebar trigger on mobile when searching
  const shouldHideSidebarTrigger = (searchOpen || isSearching) && isMobile;

  return (
    <header className={cn(
      "px-2 justify-between flex h-(--header-height) shrink-0 items-center gap-2 transition-all duration-300 ease-in-out group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)",
      isScrolled && "bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/70 shadow-sm",
      isEditorPage && "bg-sidebar",
      sidebarMargin
    )}>
      <div
        className={cn(
          "px-4-lg:px-4 py-3 flex w-full items-center -gap-4",
          shouldHideSidebarTrigger ? "px-2" : "",
        )}
      >
        {!shouldHideSidebarTrigger && (
          <SidebarTrigger
            className={cn("rounded-full transition-opacity duration-200", "opacity-100")}
          />
        )}

        {/* Editor Page: Show document title + actions */}
        {isEditorPage && editorHeaderContent ? (
          <div className="flex-1 flex items-center justify-between">
            {editorHeaderContent}
          </div>
        ) : (
          <>
            {/* Regular Pages: Show search bar unless hideSearch prop is true */}
            {!hideSearch && (
              <div className={cn("flex-1 max-w-md lg:max-w-xl mx-auto")}>
                <AppSearch placeholder="Search documents, folders, templates..." />
              </div>
            )}
            {hideSearch && <div className="w-full"></div>}
          </>
        )}

        {!shouldHideSidebarTrigger && (
          <div
            className={cn("items-center gap-3 transition-opacity duration-200")}
          >
            <div className="hidden md:flex items-center gap-3">
              <NotificationsPopover />{" "}
              {/* TEMP DISABLED: Returns null, see component file */}
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  className="rounded-full p-0 h-11 w-11 min-h-[44px] min-w-[44px]"
                  onClick={() => openSettingsDialog()}
                  aria-label="Open user settings"
                >
                  <UserAvatar
                    user={currentUser}
                    seed={settings.avatarSeed}
                    size={40}
                    className="cursor-pointer"
                  />
                </Button>
              </div>
            </div>
            <div className="md:hidden flex items-center gap-2">
              <NotificationsPopover />{" "}
              {/* TEMP DISABLED: Returns null, see component file */}
              <Button
                variant="ghost"
                className="rounded-full p-0 h-11 w-11 min-h-[44px] min-w-[44px]"
                onClick={() => openSettingsDialog()}
                aria-label="Open user settings"
              >
                <UserAvatar
                  user={currentUser}
                  seed={settings.avatarSeed}
                  size={40}
                  className="cursor-pointer"
                />
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
