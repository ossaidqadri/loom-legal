import { useStore } from '@nanostores/react'
import { SidebarTrigger } from "@/components/ui/sidebar"
import { AppSearch } from "@/components/home/navigation/app-search"
import { NotificationsPopover } from "@/components/home/notifications-popover" // TEMP DISABLED: Returns null, see component file
import { $searchOpen, $isSearching } from '@/state/search'
import { $auth, getUserInitials } from '@/state/auth'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { openSettingsDialog } from '@/state/settings-dialog'
import { Input } from '../ui/input'
import { useCollection } from '@repo/shadcn-ui/hooks/use-collection'
import cloudStore from '@repo/shadcn-ui/lib/cloudstore'
import { computed } from 'nanostores'

interface SiteHeaderProps {
  hideSearch?: boolean;
}

export function SiteHeader({ hideSearch = false }: SiteHeaderProps) {
  const searchOpen = useStore($searchOpen)
  const isSearching = useStore($isSearching)
  const currentUser = useStore(computed($auth, (state) => state.user));
  const userInitials = getUserInitials(currentUser)
  const isMobile = useIsMobile();
  const query = cloudStore?.query.orderBy('createdAt', 'DESCENDING');
  const d = useCollection(cloudStore.collection('todos'), query);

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
          <Input className='w-full text-xl font-semibold text-underline border bg-background' placeholder='My Document.pdf' />
        </div> */}
        {/* <div>
        {JSON.stringify(d)}
        </div> */}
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
        {hideSearch && <div className='w-full'></div>}

        {!shouldHideSidebarTrigger && <div className={cn(
          "items-center gap-3 transition-opacity duration-200",
        )}>
          <div className="hidden md:flex items-center gap-3">
            <div>{JSON.stringify(currentUser)}</div>
            <NotificationsPopover /> {/* TEMP DISABLED: Returns null, see component file */}
            <div className="flex items-center gap-2">
              {/* <span className="text-sm font-medium">{currentUser?.displayName || 'User'}</span> */}
              <Avatar className="cursor-pointer bg-neutral-200" onClick={() => openSettingsDialog()}>
                <AvatarImage src="/avatars/avatar-3.png" />
                <AvatarFallback>{userInitials || 'U'}</AvatarFallback>
              </Avatar>
            </div>
          </div>
          <div className="md:hidden flex items-center gap-2">
            <NotificationsPopover /> {/* TEMP DISABLED: Returns null, see component file */}
            <Avatar className="cursor-pointer bg-neutral-200" onClick={() => openSettingsDialog()}>
              <AvatarImage src="/avatars/avatar-3.png" />
              <AvatarFallback>{userInitials || 'U'}</AvatarFallback>
            </Avatar>
          </div>
        </div>}
      </div>
    </header>
  )
}
