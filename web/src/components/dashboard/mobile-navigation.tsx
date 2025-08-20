import { useState } from 'react';
import { IconMenu2, IconX, IconHome, IconFolder, IconFile, IconBell, IconUser, IconSearch, IconPlus } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AccountPopover } from "./account-popover";
import { NotificationsPopover } from "./notifications-popover";
import currentUser from "@/data/users/current-user.json";
import folders from "@/data/dashboard/home/folders.json";

interface MobileNavigationProps {
  currentPage?: string;
}

export function MobileNavigation({ currentPage = 'dashboard' }: MobileNavigationProps) {
  const [open, setOpen] = useState(false);

  const mainMenuItems = [
    { icon: IconHome, label: 'Dashboard', href: '/dashboard', count: 0 },
    { icon: IconFile, label: 'Recent Files', href: '/files', count: 4 },
    { icon: IconFolder, label: 'All Folders', href: '/folders', count: folders.length },
  ];

  const quickActions = [
    { icon: IconPlus, label: 'New File', action: 'new-file' },
    { icon: IconFolder, label: 'New Folder', action: 'new-folder' },
    { icon: IconSearch, label: 'Search', action: 'search' },
  ];

  return (
    <div className="md:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="sm" className="p-2">
            <IconMenu2 className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-80 p-0">
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-4 border-b">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                    <AvatarFallback>{currentUser.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">{currentUser.name}</h3>
                    <p className="text-sm text-muted-foreground">{currentUser.organization.name}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                  <IconX className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Quick Actions */}
              <div className="grid grid-cols-3 gap-2">
                {quickActions.map((action) => (
                  <Button
                    key={action.action}
                    variant="outline"
                    size="sm"
                    className="flex flex-col gap-1 h-auto py-3"
                    onClick={() => {
                      console.log('Quick action:', action.action);
                      setOpen(false);
                    }}
                  >
                    <action.icon className="h-4 w-4" />
                    <span className="text-xs">{action.label}</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Main Navigation */}
            <ScrollArea className="flex-1 px-4">
              <div className="py-4 space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground mb-3">NAVIGATION</h4>
                {mainMenuItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                      currentPage === item.href.slice(1) 
                        ? 'bg-primary text-primary-foreground' 
                        : 'hover:bg-muted'
                    }`}
                    onClick={() => setOpen(false)}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="h-5 w-5" />
                      <span className="font-medium">{item.label}</span>
                    </div>
                    {item.count > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        {item.count}
                      </Badge>
                    )}
                  </a>
                ))}
              </div>

              <Separator className="my-4" />

              {/* Folders */}
              <div className="py-4 space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground mb-3">FOLDERS</h4>
                {folders.slice(0, 6).map((folder) => (
                  <a
                    key={folder.id}
                    href={`/folder/${folder.id}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                    onClick={() => setOpen(false)}
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-4 h-4 rounded-sm"
                        style={{ backgroundColor: folder.meta.color }}
                      />
                      <span className="font-medium truncate">{folder.name}</span>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {folder.meta.fileCount}
                    </Badge>
                  </a>
                ))}
                
                {folders.length > 6 && (
                  <a
                    href="/folders"
                    className="flex items-center justify-center p-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setOpen(false)}
                  >
                    View all folders ({folders.length - 6} more)
                  </a>
                )}
              </div>

              <Separator className="my-4" />

              {/* Account Actions */}
              <div className="py-4 space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground mb-3">ACCOUNT</h4>
                
                <a
                  href="/profile"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
                  onClick={() => setOpen(false)}
                >
                  <IconUser className="h-5 w-5" />
                  <span className="font-medium">Profile</span>
                </a>
                
                <a
                  href="/settings"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
                  onClick={() => setOpen(false)}
                >
                  <IconBell className="h-5 w-5" />
                  <span className="font-medium">Settings</span>
                </a>
              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="p-4 border-t">
              <div className="text-xs text-muted-foreground text-center">
                <p>© 2024 Lexa Legal Services</p>
                <p className="mt-1">Version 1.0.0</p>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function MobileHeader({ 
  title, 
  showBack = false, 
  onBack,
  actions 
}: { 
  title: string; 
  showBack?: boolean; 
  onBack?: () => void;
  actions?: React.ReactNode;
}) {
  return (
    <div className="md:hidden flex items-center justify-between p-4 border-b bg-background sticky top-0 z-40">
      <div className="flex items-center gap-3">
        {showBack && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onBack || (() => window.history.back())}
          >
            ←
          </Button>
        )}
        <h1 className="text-lg font-semibold truncate">{title}</h1>
      </div>
      
      <div className="flex items-center gap-2">
        {actions}
        <NotificationsPopover />
        <MobileNavigation />
      </div>
    </div>
  );
}

export function MobileBottomNav({ currentPage = 'dashboard' }: { currentPage?: string }) {
  const navItems = [
    { icon: IconHome, label: 'Home', href: '/dashboard', key: 'dashboard' },
    { icon: IconFolder, label: 'Folders', href: '/folders', key: 'folders' },
    { icon: IconFile, label: 'Files', href: '/files', key: 'files' },
    { icon: IconSearch, label: 'Search', href: '/search', key: 'search' },
    { icon: IconUser, label: 'Profile', href: '/profile', key: 'profile' },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t">
      <div className="grid grid-cols-5">
        {navItems.map((item) => (
          <a
            key={item.key}
            href={item.href}
            className={`flex flex-col items-center gap-1 p-3 transition-colors ${
              currentPage === item.key
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <item.icon className="h-5 w-5" />
            <span className="text-xs font-medium">{item.label}</span>
          </a>
        ))}
      </div>
    </div>
  );
}