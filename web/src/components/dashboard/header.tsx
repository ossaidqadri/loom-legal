import { IconBell } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { AppSearch } from "@/components/dashboard/app-search"

export function SiteHeader() {
  return (
    <header className="flex h-(--header-height) border-b shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-4 px-4 lg:px-6">
        <SidebarTrigger />
        
        <div className="flex-1 max-w-xl mx-auto">
          <AppSearch 
            placeholder="Search" 
            className="h-10"
          />
        </div>
        
        <div className="hidden md:flex items-center gap-3">
          <Button variant="ghost" size="sm" className="p-2 rounded-full">
            <IconBell className="w-5 h-5" />
          </Button>
          
          <Avatar className="w-8 h-8">
            <AvatarImage src="/avatars/user.jpg" alt="User" />
            <AvatarFallback>U</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  )
}
