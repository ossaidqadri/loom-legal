import { useStore } from '@nanostores/react'
import { SidebarTrigger } from "@/components/ui/sidebar"
// import { AccountPopover } from "@/components/home/navigation/account-popover"
import { NotificationsPopover } from "@/components/home/notifications-popover"
// import { MobileNavigation } from "@/components/home/mobile-navigation"
import { $searchOpen, $isSearching } from '@/state/search'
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
        {/* <div>
          <h2 className='text-lg font-semibold'>Ask Lexa</h2>
        </div> */}

        {!shouldHideSidebarTrigger && <div className={cn(
          "items-center ml-auto gap-3 transition-opacity duration-200",
        )}>
          <div className="hidden md:flex items-center gap-3">
            <NotificationsPopover />
            <Avatar className="cursor-pointer bg-neutral-200" onClick={() => openSettingsDialog()}>
              <AvatarImage src="/avatars/avatar-3.png" />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
          </div>
          <div className="md:hidden flex items-center gap-2">
            <NotificationsPopover />
            <Avatar className="cursor-pointer bg-neutral-200" onClick={() => openSettingsDialog()}>
              <AvatarImage src="/avatars/avatar-3.png" />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
          </div>
        </div>}
      </div>
    </header>
  )
}
