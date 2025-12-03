"use client";
import React from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import WaitlistForm from "@/components/waitlist-form";

interface WaitlistButtonProps {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  className?: string;
  children?: React.ReactNode;
}

export default function WaitlistButton({
  variant = "link",
  className = "px-1",
  children = "Join Waitlist"
}: WaitlistButtonProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={variant} className={className}>
          {children}
        </Button>
      </DialogTrigger>
      <DialogContent className="p-0 bg-transparent border-none shadow-none max-w-md">
        <WaitlistForm />
      </DialogContent>
    </Dialog>
  );
}
