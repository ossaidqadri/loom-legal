"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { $auth } from "@/state/auth";
import { useStore } from "@nanostores/react";
import { searchActions } from "@/state/search";
import { useDocumentUpload } from "@/hooks/use-document-upload";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";

// Lazy load heavy components
const ReactHome = dynamic(() => import("@/components/home"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
    </div>
  ),
});

const LiveFoldersView = dynamic(
  () =>
    import("@/components/shared/ui/live-folders-view").then((m) => ({
      default: m.LiveFoldersView,
    })),
  { ssr: false },
);

const LiveListView = dynamic(
  () =>
    import("@/components/shared/ui/live-list-view").then((m) => ({
      default: m.LiveListView,
    })),
  { ssr: false },
);

const Banner = dynamic(
  () => import("@/components/home/banner").then((m) => ({ default: m.Banner })),
  { ssr: false },
);

export default function HomePage() {
  const router = useRouter();
  const authState = useStore($auth);
  const [showBanner, setShowBanner] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [isDragOver, setIsDragOver] = useState(false);
  const [dragCounter, setDragCounter] = useState(0);
  const { uploadFiles, isUploading, uploadingFiles } = useDocumentUpload();

  useEffect(() => {
    // Give auth state time to initialize
    const timeout = setTimeout(() => {
      setIsChecking(false);
    }, 100);

    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    // Don't redirect while still checking
    if (isChecking) return;

    // Check if user is authenticated
    if (!authState.user && !authState.isLoading) {
      router.push("/auth/login");
      return;
    }

    if (authState.user) {
      // Set the current page context for search
      searchActions.setCurrentPage("home");

      // Check if banner should be shown (check cookie)
      const bannerClosed = document.cookie.includes("lx.popups.0152.cl=true");
      setShowBanner(!bannerClosed);
    }
  }, [authState.user, authState.isLoading, router, isChecking]);

  // Drag and drop handlers
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter((prev) => prev + 1);

    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragOver(true);
    }
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter((prev) => {
      const newCount = prev - 1;
      if (newCount === 0) {
        setIsDragOver(false);
      }
      return newCount;
    });
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();

      setIsDragOver(false);
      setDragCounter(0);

      const { files } = e.dataTransfer;
      if (files && files.length > 0) {
        const results = await uploadFiles(files);

        // Navigate to first successfully uploaded document
        const firstSuccess = results.find((r) => r.success);
        if (firstSuccess?.documentId) {
          setTimeout(() => {
            router.push(`/document/${firstSuccess.documentId}`);
          }, 500);
        }
      }
    },
    [uploadFiles, router],
  );

  // Show loading while checking auth
  if (isChecking || authState.isLoading || !authState.user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <ReactHome pathname="/home">
      <div
        className={cn(
          "px-2 md:px-4 pb-2 relative",
          isDragOver && "bg-blue-50/50",
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {/* Drag Overlay */}
        {isDragOver && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-blue-50/90 backdrop-blur-sm pointer-events-none">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                <Upload className="w-10 h-10 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-blue-900 mb-2">
                Drop documents to upload
              </h3>
              <p className="text-blue-700 text-sm">
                PDF and Word documents will be converted and added to your vault
              </p>
            </div>
          </div>
        )}

        {/* Upload Progress Indicator */}
        {isUploading && uploadingFiles.size > 0 && (
          <div className="fixed bottom-4 right-4 z-50 bg-white rounded-lg shadow-lg border border-border p-4 min-w-[300px]">
            <h4 className="font-semibold text-sm mb-2">Uploading Documents</h4>
            <div className="space-y-2">
              {Array.from(uploadingFiles.entries()).map(
                ([id, fileInfo]) => (
                  <div key={id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate max-w-[200px]">
                        {fileInfo.name}
                      </span>
                      <span className="text-muted-foreground">
                        {fileInfo.progress}%
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-1.5">
                      <div
                        className="bg-primary h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${fileInfo.progress}%` }}
                      />
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>
        )}

        <div className="mx-auto max-w-7xl flex flex-col gap-y-8">
          {showBanner && <Banner />}

          <LiveFoldersView
            showHeadline={true}
            headlineText="Recent Folders"
            mode="recent-folders"
            defaultSortField="modified"
            collapsible={true}
            sortable={true}
          />
          <LiveListView
            headlineText="Quick Access"
            showHeadline={true}
            defaultSortField="modified"
            collapsible={true}
            sortable={true}
            mode="recent-files"
          />
        </div>
      </div>
    </ReactHome>
  );
}
