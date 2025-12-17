'use client';

import React, { useState, useRef } from 'react';
import { Menu } from 'lucide-react';

interface Props {
  class?: string;
}

export default function MenuButton({ class: className }: Props = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const toggleMenu = () => {
    if (dialogRef.current) {
      if (isOpen) {
        dialogRef.current.close();
      } else {
        dialogRef.current.showModal();
      }
      setIsOpen(!isOpen);
    }
  };

  const closeMenu = () => {
    if (dialogRef.current) {
      dialogRef.current.close();
      setIsOpen(false);
    }
  };

  return (
    <>
      <button
        onClick={toggleMenu}
        type="button"
        className={`inline-flex items-center justify-center p-2 rounded-lg text-foreground hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary min-h-[44px] min-w-[44px] touch-manipulation md:hidden ${className || ''}`}
        aria-label="Open menu"
      >
        <Menu className="h-6 w-6" />
      </button>

      <dialog
        ref={dialogRef}
        className="fixed inset-y-0 right-0 left-auto h-full max-h-[100dvh] w-3/4 sm:max-w-sm bg-background border-l border-border shadow-lg p-0 open:flex flex-col gap-4 data-[state=open]:animate-in data-[state=closed]:animate-out"
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            closeMenu();
          }
        }}
      >
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Menu</h2>
        </div>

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
            <button
              onClick={closeMenu}
              className="w-full bg-[#1d6360] hover:bg-[#1a5754] text-white font-medium py-3 px-4 rounded-lg transition-colors min-h-[44px]"
            >
              Get Started
            </button>
          </div>
        </nav>
      </dialog>
    </>
  );
}
