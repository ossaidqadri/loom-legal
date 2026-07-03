"use client";

import { useStore } from "@nanostores/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";
import { $auth } from "@/state/auth";
import { AppSidebar } from "@/components/home/navigation/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import "@/components/tiptap-templates/simple/simple-editor.css";

export default function DocumentPage() {
  const router = useRouter();
  const authState = useStore($auth);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setIsChecking(false), 100);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (isChecking) return;
    if (!authState.user && !authState.isLoading) {
      router.push("/auth/login");
    }
  }, [authState.user, authState.isLoading, isChecking, router]);

  if (isChecking || authState.isLoading || !authState.user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
        } as React.CSSProperties
      }
    >
      <AppSidebar pathname="/document" variant="inset" />
      <SidebarInset className="overflow-hidden flex flex-col h-screen">
        <SimpleEditor />
      </SidebarInset>
    </SidebarProvider>
  );
}
