"use client";

import { useStore } from "@nanostores/react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect } from "react";
import { $auth } from "@/state/auth";
import { editorUIState } from "@/state/editor";
import { searchActions } from "@/state/search";
import { useCloudStore } from "@/hooks/use-cloudstore";
import cloudStore from "@/lib/cloudstore";
import type { Document } from "@shared-types";
import { onboardingToasts } from "@/lib/onboarding-toasts";

// Lazy load heavy components
const Editor = dynamic(() => import("@/components/editor/editor"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
    </div>
  ),
});

const EditorHeaderContent = dynamic(
  () =>
    import("@/components/editor/editor-header-content").then((m) => ({
      default: m.EditorHeaderContent,
    })),
  { ssr: false },
);

const ReactHome = dynamic(() => import("@/components/home"), {
  ssr: false,
  loading: () => null,
});

export default function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const authState = useStore($auth);
  // const { getDocument } = useCloudStore();
  const [documentId, setDocumentId] = React.useState<string | null>(null);
  const [isChecking, setIsChecking] = React.useState(true);

  React.useEffect(() => {
    params.then((p) => setDocumentId(p.id));
  }, [params]);

  React.useEffect(() => {
    // Give auth state time to initialize
    const timeout = setTimeout(() => {
      setIsChecking(false);
    }, 100);

    return () => clearTimeout(timeout);
  }, []);

  // Update page title when document data is available
  useEffect(() => {
    if (!documentId || !cloudStore) return;

    // Set up a watcher for the document
    const documentsCollection = cloudStore.collection("documents");
    const query = cloudStore.query.where("_id", "EQUAL", documentId);

    const unwatch = documentsCollection.watch(query, ({ collection }: { collection: any[] }) => {
      const doc = collection[0] as Document | undefined;
      if (doc) {
        document.title = `${doc.title} | Lexa Document Editor`;
      }
    });

    return () => {
      if (unwatch && typeof unwatch.stop === "function") {
        unwatch.stop();
      }
    };
  }, [documentId]);

  useEffect(() => {
    // Don't redirect while still checking
    if (isChecking) return;

    // Check if user is authenticated
    if (!authState.user && !authState.isLoading) {
      router.push("/auth/login");
      return;
    }

    if (!documentId) {
      return;
    }

    if (authState.user) {
      // Set the current page context for search
      searchActions.setCurrentPage(`document/${documentId}`);
    }

    // Listen for AI panel and comments sidebar state changes and update header (desktop only)
    const unsubscribe = editorUIState.subscribe((state) => {
      const header = document.querySelector("header");

      // Only apply padding on desktop (md breakpoint = 768px)
      const isDesktop = window.innerWidth >= 768;
      const totalSidebarWidth = isDesktop ? (state.isAIPanelOpen ? 320 : 0) + (state.isCommentsSidebarOpen ? 320 : 0) : 0;

      if (header) {
        header.style.paddingRight = `${totalSidebarWidth}px`;
        header.style.transition = "padding-right 0.3s ease-in-out";
      }
    });

    return () => {
      unsubscribe();
    };
  }, [authState.user, authState.isLoading, documentId, router, isChecking]);

  // Editor onboarding
  useEffect(() => {
    const isOnboarding = searchParams.get("onboarding") === "true";
    const templateSelected =
      localStorage.getItem("lexa-onboarding-template-selected") === "true";

    if (isOnboarding && templateSelected && documentId) {
      setTimeout(() => {
        onboardingToasts.editor.start(() => {
          localStorage.setItem("lexa-onboarding-editor-completed", "true");
          router.push("/home?onboarding=fileManagement");
        });
      }, 2000);
    }
  }, [searchParams, documentId, router]);

  if (isChecking || authState.isLoading || !authState.user || !documentId) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <ReactHome
      pathname={`/document/${documentId}`}
      isEditorPage={true}
      hideSearch={true}
      editorHeaderContent={<EditorHeaderContent documentId={documentId} />}
    >
      <Editor
        documentId={documentId}
        hocusPocusHost={process.env.HOCUSPOCUS_URI ?? "https://client5.otherdev.com/hocuspocus/v1/"}
      />
    </ReactHome>
  );
}
