"use client";
import { useStore } from "@nanostores/react";
import { Download, Loader2 } from "lucide-react";
import React from "react";
import { Button } from "@/components/ui/button";
import {
  getPageDimensions,
  type Orientation,
  type PageSettings,
  type PageSizeId,
} from "@/lib/page-config";
import { editorInstance, pageSettingsState } from "@/state/editor";
import { $documentStore } from "@/state/document";
import { showToast } from "@/lib/toast";

interface DownloadButtonProps {
  documentTitle?: string;
}

export const DownloadButton = React.forwardRef<
  HTMLButtonElement,
  DownloadButtonProps
>(({ documentTitle, ...props }, ref) => {
  const editor = useStore(editorInstance);
  const pageSettings = useStore(pageSettingsState);
  const [isGenerating, setIsGenerating] = React.useState(false);

  // Convert nano store format to PageSettings
  const getCurrentPageSettings = (): PageSettings => ({
    pageSize: pageSettings.pageSize as PageSizeId,
    orientation: pageSettings.orientation as Orientation,
    margins: {
      top: pageSettings.marginTop,
      right: pageSettings.marginRight,
      bottom: pageSettings.marginBottom,
      left: pageSettings.marginLeft,
    },
    customDimensions:
      pageSettings.pageSize === "custom"
        ? {
            width: pageSettings.customWidth,
            height: pageSettings.customHeight,
          }
        : undefined,
  });

  const handleDownload = async () => {
    if (!editor) return;

    setIsGenerating(true);

    try {
      const settings = getCurrentPageSettings();
      const pageDimensions = getPageDimensions(settings);

      // Get clean editor content - remove only pagination UI elements
      const editorContent = editor.getHTML();
      const cleanContent = editorContent
        .replace(/<div[^>]*data-rm-pagination[^>]*>[\s\S]*?<\/div>/g, "")
        .replace(
          /<div[^>]*class="[^"]*rm-page-break[^"]*"[^>]*>[\s\S]*?<\/div>/g,
          "",
        )
        .replace(
          /<div[^>]*class="[^"]*rm-page-header[^"]*"[^>]*>[\s\S]*?<\/div>/g,
          "",
        )
        .replace(
          /<div[^>]*class="[^"]*rm-page-footer[^"]*"[^>]*>[\s\S]*?<\/div>/g,
          "",
        )
        .replace(
          /<div[^>]*class="[^"]*rm-pagination-gap[^"]*"[^>]*>[\s\S]*?<\/div>/g,
          "",
        );

      // Get document title from prop or fallback to store
      const title =
        documentTitle || $documentStore.get().title || "Untitled Document";

      // Call API to generate PDF
      const response = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          htmlContent: cleanContent,
          pageSettings: {
            width: pageDimensions.width,
            height: pageDimensions.height,
            marginTop: settings.margins.top,
            marginRight: settings.margins.right,
            marginBottom: settings.margins.bottom,
            marginLeft: settings.margins.left,
          },
          documentTitle: title,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate PDF");
      }

      // Get PDF blob
      const blob = await response.blob();

      // Extract filename from Content-Disposition header
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = "document.pdf";
      if (contentDisposition) {
        const matches = /filename="([^"]+)"/.exec(contentDisposition);
        if (matches?.[1]) {
          filename = matches[1];
        }
      }

      // Create download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showToast.success("PDF downloaded successfully");
    } catch (error) {
      console.error("PDF generation error:", error);
      showToast.error(
        "Failed to generate PDF",
        error instanceof Error ? error.message : "Unknown error",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // Simple download function - trigger automatic download
  const handleDownloadClick = async () => {
    await handleDownload();
  };

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="sm"
      onClick={handleDownloadClick}
      disabled={isGenerating}
      className="h-7 w-7 sm:h-8 sm:w-8 p-0 transition-all duration-200 ease-in-out hover:bg-muted hover:scale-105 active:scale-95 disabled:opacity-50"
      aria-label={isGenerating ? "Generating PDF..." : "Download document"}
      {...props}
    >
      {isGenerating ? (
        <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" />
      ) : (
        <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-200 hover:rotate-12" />
      )}
    </Button>
  );
});

DownloadButton.displayName = "DownloadButton";
