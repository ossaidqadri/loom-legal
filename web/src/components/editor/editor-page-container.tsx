"use client";

import { useStore } from "@nanostores/react";
import type { ReactNode } from "react";
import { pageSettingsState } from "@/state/editor";
import {
  getPageWidthInPixels,
  type PageSettings,
  type PageSizeId,
  type Orientation,
} from "@/lib/page-config";

interface EditorPageContainerProps {
  children: ReactNode;
  /** Optional className for the page container */
  className?: string;
  /** Show debug info in development */
  showDebug?: boolean;
}

/**
 * EditorPageContainer - Visual container that displays the editor with correct page dimensions
 *
 * This component creates the "Google Docs" effect by:
 * - Setting the correct page WIDTH based on current page settings
 * - Displaying white page(s) on a gray background
 * - Adding shadow for visual depth
 * - Coordinating with PaginationPlus which handles HEIGHT and page breaks
 *
 * The width constraint is critical - it tells the pagination plugin how wide the content area is.
 */
export function EditorPageContainer({
  children,
  className = "",
  showDebug = false,
}: EditorPageContainerProps) {
  const currentSettings = useStore(pageSettingsState);

  // Convert nanostore format to PageSettings
  const pageSettings: PageSettings = {
    pageSize: currentSettings.pageSize as PageSizeId,
    orientation: currentSettings.orientation as Orientation,
    margins: {
      top: currentSettings.marginTop,
      right: currentSettings.marginRight,
      bottom: currentSettings.marginBottom,
      left: currentSettings.marginLeft,
    },
    customDimensions:
      currentSettings.pageSize === "custom"
        ? {
            width: currentSettings.customWidth,
            height: currentSettings.customHeight,
          }
        : undefined,
  };

  // Get page width in pixels - this is the key dimension
  const pageWidth = getPageWidthInPixels(pageSettings);

  // Debug info for development
  const debugInfo = showDebug && (
    <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded z-50 pointer-events-none">
      {pageSettings.pageSize.toUpperCase()} - {pageSettings.orientation} - {pageWidth}px wide
    </div>
  );

  return (
    <div className="flex justify-center w-full bg-secondary min-h-screen py-8 px-4">
      {/* Page container with exact width */}
      <div
        className={`bg-white shadow-lg relative ${className}`}
        style={{
          width: `${pageWidth}px`,
          maxWidth: "100%", // Responsive - allow shrinking on small screens
        }}
      >
        {debugInfo}

        {/*
          Children is the EditorContent from TipTap.
          The PaginationPlus plugin will handle:
          - Page height and breaks
          - Top/bottom margins
          - Multiple pages with gaps between them

          We just provide the width constraint here.
        */}
        {children}
      </div>
    </div>
  );
}
