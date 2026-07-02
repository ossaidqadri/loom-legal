'use client';

import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import WaitlistButton from '@/components/interactive/WaitlistButton';
import { cn } from '@/lib/utils';

interface Props {
  className?: string;
  class?: string;
}

export default function MenuButton({ class: astroClass, className }: Props = {}) {
  const [open, setOpen] = useState(false);
  const finalClass = cn(astroClass, className);

  const closeMenu = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn("md:hidden", finalClass)}
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-3/4 sm:max-w-sm p-0">
        <SheetHeader className="p-6 border-b border-border">
          <SheetTitle className="text-left">Menu</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-4 px-4 mt-4">
          <a
            href="/#about"
            onClick={closeMenu}
            className="flex items-center px-4 py-3 text-base font-medium text-foreground hover:bg-muted rounded-lg transition-colors min-h-[44px]"
          >
            About
          </a>
          <a
            href="/#waitlist"
            onClick={closeMenu}
            className="flex items-center px-4 py-3 text-base font-medium text-foreground hover:bg-muted rounded-lg transition-colors min-h-[44px]"
          >
            Waitlist
          </a>
          <a
            href="/contact"
            onClick={closeMenu}
            className="flex items-center px-4 py-3 text-base font-medium text-foreground hover:bg-muted rounded-lg transition-colors min-h-[44px]"
          >
            Contact
          </a>

          <div className="pt-4 mt-4 border-t border-border">
            <WaitlistButton 
              className="w-full justify-center" 
              buttonText="Get Started" 
              showIcon={false}
              size="default"
            />
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
