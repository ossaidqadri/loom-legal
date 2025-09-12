import { useStore } from '@nanostores/react'
import { SidebarTrigger } from "@/components/ui/sidebar"
import { AppSearch } from "@/components/home/navigation/app-search"
// import { AccountPopover } from "@/components/home/navigation/account-popover"
import { NotificationsPopover } from "@/components/home/notifications-popover"
// import { MobileNavigation } from "@/components/home/mobile-navigation"
import { $searchOpen, $isSearching } from '@/state/search'
import { $authState } from '@/state/auth'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { openSettingsDialog } from '@/state/settings-dialog'

interface SiteHeaderProps {
  hideSearch?: boolean;
}

export function SiteHeader({ hideSearch = false }: SiteHeaderProps) {
  const searchOpen = useStore($searchOpen)
  const isSearching = useStore($isSearching)
  const authState = useStore($authState)
  const isMobile = useIsMobile()

  // Hide sidebar trigger on mobile when searching
  const shouldHideSidebarTrigger = (searchOpen || isSearching) && isMobile

  return (
    <header className="justify-between flex h-(--header-height) shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className={cn(
        "px-4 lg:px-4 flex w-full items-center gap-4",
        shouldHideSidebarTrigger ? 'px-2' : ''
      )}>
        {!shouldHideSidebarTrigger && <SidebarTrigger className={cn(
          "transition-opacity duration-200",
          "opacity-100"
        )} />}

        {/* Show search bar unless hideSearch prop is true */}
        {!hideSearch && (
          <div className={cn(
            "flex-1 transition-all duration-200",
            (isMobile && searchOpen || isSearching) ? "max-w-full" : "max-w-xl mx-auto"
          )}>
            <AppSearch
              placeholder="Search documents, folders, templates..."
              className={cn(
                "transition-all duration-200",
                searchOpen || isSearching ? "h-12" : "h-10"
              )}
            />
          </div>
        )}

        {!shouldHideSidebarTrigger && <div className={cn(
          "items-center gap-3 transition-opacity duration-200",
        )}>
          <div className="hidden md:flex items-center gap-3">
            <NotificationsPopover />
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{authState.user?.displayName}</span>
              <Avatar className="cursor-pointer bg-neutral-200" onClick={() => openSettingsDialog()}>
                <AvatarImage src={authState.user?.photoURL || "/avatars/avatar-3.png"} />
                <AvatarFallback>{authState.user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
              </Avatar>
            </div>
          </div>
          <div className="md:hidden flex items-center gap-2">
            <NotificationsPopover />
            <Avatar className="cursor-pointer bg-neutral-200" onClick={() => openSettingsDialog()}>
              <AvatarImage src={authState.user?.photoURL || "/avatars/avatar-3.png"} />
              <AvatarFallback>{authState.user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
          </div>
        </div>}
      </div>
    </header>
  )
}
