import { useStore } from '@nanostores/react'
import { SidebarTrigger } from "@/components/ui/sidebar"
import { NotificationsPopover } from "@/components/home/notifications-popover" // TEMP DISABLED: Returns null, see component file
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { openSettingsDialog } from '@/state/settings-dialog'
import { useStore } from '@nanostores/react'
import { $auth, getUserInitials } from '@/state/auth'

interface SiteHeaderProps {
  chatId?: string | number;
}

export function SiteHeader({ chatId }: SiteHeaderProps) {
  const isMobile = useIsMobile()
  const { user: currentUser } = useStore($auth)
  const userInitials = getUserInitials(currentUser)

  return (
    <header className="justify-between flex h-(--header-height) shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="px-4 lg:px-4 flex w-full items-center gap-4">
        <SidebarTrigger className="transition-opacity duration-200 opacity-100" />


        {/* Right side actions */}
        <div className="items-center ml-auto gap-3 transition-opacity duration-200">
          <div className="hidden md:flex items-center gap-3">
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
            <Avatar
              className="cursor-pointer bg-neutral-200"
              onClick={() => openSettingsDialog()}
            >
              <AvatarImage src="/avatars/avatar-3.png" />
              <AvatarFallback>{userInitials || 'U'}</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </div>
    </header>
  )
}
