import { useStore } from '@nanostores/react'
import { SidebarTrigger } from "@/components/ui/sidebar"
import { AppSearch } from "@/components/dashboard/app-search"
import { AccountPopover } from "@/components/dashboard/account-popover"
import { NotificationsPopover } from "@/components/dashboard/notifications-popover"
import { MobileNavigation } from "@/components/dashboard/mobile-navigation"
import { $searchOpen, $isSearching } from '@/state/search'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'

export function SiteHeader() {
  const searchOpen = useStore($searchOpen)
  const isSearching = useStore($isSearching)
  const isMobile = useIsMobile()
  
  // Hide search bar only on statutes page
  const isStatutesPage = typeof window !== 'undefined' && window.location.pathname.includes('/statutes')
  
  // Hide sidebar trigger on mobile when searching
  const shouldHideSidebarTrigger = (searchOpen || isSearching) && isMobile
  
  return (
    <header className="bg-neutral-200 flex h-(--header-height) shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-4 px-4 lg:px-6">
        <SidebarTrigger className={cn(
          "transition-opacity duration-200",
          shouldHideSidebarTrigger ? "md:opacity-100 opacity-0 pointer-events-none md:pointer-events-auto" : "opacity-100"
        )} />
        
        {/* Show search bar on all pages except statutes */}
        {!isStatutesPage && (
          <div className={cn(
            "flex-1 transition-all duration-200",
            searchOpen || isSearching ? "max-w-full" : "max-w-xl mx-auto"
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
        
        <div className={cn(
          "items-center gap-3 transition-opacity duration-200",
          searchOpen || isSearching ? "hidden" : "flex",
          isStatutesPage ? "ml-auto" : ""
        )}>
          <div className="hidden md:flex items-center gap-3">
            <NotificationsPopover />
            <AccountPopover />
          </div>
          <div className="md:hidden flex items-center gap-2">
            <NotificationsPopover />
            <MobileNavigation />
          </div>
        </div>
      </div>
    </header>
  )
}
