"use client";

import { useStore } from "@nanostores/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ShareDocumentDialog } from "@/components/share/share-document-dialog";
import { AppSidebar } from "@/components/home/navigation/app-sidebar";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { useDocumentLoader } from "@/hooks/use-document-loader";
import { updateDocument } from "@/lib/firestore-service";
import { showToast } from "@/lib/toast";
import { $auth } from "@/state/auth";
import { $collections } from "@/state/collections";
import "@/components/tiptap-templates/simple/simple-editor.css";

export default function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const authState = useStore($auth);
  const collections = useStore($collections);
  const [isChecking, setIsChecking] = useState(true);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [resolvedParams, setResolvedParams] = useState<{ id: string } | null>(
    null,
  );

  // Resolve params (Next.js 15+)
  useEffect(() => {
    params.then(setResolvedParams);
  }, [params]);

  const { error } = useDocumentLoader({
    documentId: resolvedParams?.id ?? "",
    currentUserId: authState.user?.id,
    currentUserEmail: authState.user?.email,
  });

  // Get live document from collections store (auto-updates via Firestore watcher)
  const liveDocument = useMemo(() => {
    return (
      collections?.documents?.find((d) => d._id === resolvedParams?.id) ?? null
    );
  }, [collections?.documents, resolvedParams?.id]);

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

  const handleTitleChange = useCallback(
    async (newTitle: string) => {
      if (!resolvedParams?.id) return;
      try {
        const success = await updateDocument(resolvedParams.id, {
          title: newTitle,
        });
        if (!success) {
          showToast.error("Failed to update title");
        }
      } catch (err) {
        console.error("Title update error:", err);
        showToast.error("Failed to update title");
      }
    },
    [resolvedParams?.id],
  );

  if (isChecking || authState.isLoading || !authState.user || !resolvedParams) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-destructive">{error}</p>
          <button
            onClick={() => router.push("/home")}
            className="mt-4 text-primary hover:underline"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  // Show loading while waiting for live document from Firestore
  if (!liveDocument) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <SidebarProvider
      defaultOpen={false}
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
        } as React.CSSProperties
      }
    >
      <AppSidebar pathname="/document" variant="inset" />
      <SidebarInset className="overflow-hidden flex flex-col h-screen">
        <SimpleEditor
          title={liveDocument.title}
          documentId={resolvedParams.id}
          liveDocument={liveDocument}
          authUser={authState.user ?? undefined}
          onTitleChange={handleTitleChange}
          onShareClick={() => setShowShareDialog(true)}
        />
        <ShareDocumentDialog
          open={showShareDialog}
          onOpenChange={setShowShareDialog}
          document={liveDocument}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
