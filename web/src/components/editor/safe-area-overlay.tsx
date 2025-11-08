/**
 * SafeAreaOverlay Component
 * Visualizes the safe zones and margin areas on the document during signature placement.
 * Shows margin boundaries, content area, and validates zone placement in real-time.
 *
 * Features:
 * - Renders margin zones (top, bottom, left, right) as colored overlays
 * - Highlights the safe content area
 * - Color-coded feedback: red for margins, blue for safe area
 * - Adjusts for page scrolling and pagination
 */

import { cn } from "@/lib/utils";
import { getAllBlockedRegions } from "@/lib/signature-blockers";
// @ts-ignore
import {
  // @ts-ignore
  getAbsolutePositionFromPageRelative,
  type PageDimensions,
} from "@/lib/signature-positioning";
import type { PageMargins } from "@/lib/signature-blockers";

interface SafeAreaOverlayProps {
  /** Whether to show the overlay */
  isVisible: boolean;
  /** Page dimensions including height and gap */
  pageDimensions: PageDimensions;
  /** Page configuration with margins and dimensions */
  pageConfig: {
    pageWidth: number;
    pageHeight: number;
    margins: PageMargins;
  };
  /** Total number of pages */
  pageCount: number;
  /** Current page number being viewed (1-indexed) */
  currentPage?: number;
  /** Show only current page margin areas (false = show all pages) */
  currentPageOnly?: boolean;
  /** Optional: actual rendered page width (for responsive layouts) */
  renderedPageWidth?: number;
}

export function SafeAreaOverlay({
  isVisible,
  pageDimensions,
  pageConfig,
  pageCount,
  currentPage = 1,
  currentPageOnly = true,
  renderedPageWidth,
}: SafeAreaOverlayProps) {
  if (!isVisible) return null;

  // Use rendered width if provided, otherwise use config width
  const effectivePageWidth = renderedPageWidth || pageConfig.pageWidth;

  /**
   * Helper: Convert page-relative coordinates to absolute container coordinates
   * Accounts for page height, gaps between pages, and scroll position
   */
  const getAbsoluteY = (
    pageNumber: number,
    pageRelativeY: number
  ): number => {
    const { pageHeight, pageGap } = pageDimensions;
    return (
      (pageNumber - 1) * (pageHeight + pageGap) +
      pageRelativeY
    );
  };

  /**
   * Render margin blockers for a specific page
   * Returns JSX elements for all four margin areas (top, bottom, left, right)
   */
  const renderPageMargins = (pageNumber: number) => {
    const blockers = getAllBlockedRegions(
      pageNumber,
      effectivePageWidth,
      pageConfig.pageHeight,
      pageConfig.margins
    );

    // Filter only margin-type blockers
    const marginBlockers = blockers.filter((b) => b.type === "margin");

    return marginBlockers.map((blocker, idx) => {
      // Convert page-relative Y position to absolute position
      const absoluteY = getAbsoluteY(pageNumber, blocker.y);
      const absoluteHeight = blocker.height;

      return (
        <div
          key={`margin-${pageNumber}-${idx}`}
          className="absolute bg-red-500/15 border border-red-400/40 pointer-events-none"
          style={{
            left: `${blocker.x}px`,
            top: `${absoluteY}px`,
            width: `${blocker.width}px`,
            height: `${absoluteHeight}px`,
            zIndex: 30, // Below signature zones (z-40) but above content
          }}
          title={`${blocker.label} (${blocker.width}×${absoluteHeight}px)`}
        >
          {/* Margin label - only show if area is large enough */}
          {blocker.width > 80 && absoluteHeight > 30 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-medium text-red-600/60 bg-white/70 px-2 py-1 rounded">
                {blocker.label}
              </span>
            </div>
          )}
        </div>
      );
    });
  };

  /**
   * Render safe area highlight for a specific page
   * Shows the content area where signatures CAN be placed
   */
  const renderSafeArea = (pageNumber: number) => {
    const marginTopPx = (pageConfig.margins.top * 96) / 25.4; // inches to pixels
    const marginBottomPx = (pageConfig.margins.bottom * 96) / 25.4;
    const marginLeftPx = (pageConfig.margins.left * 96) / 25.4;
    const marginRightPx = (pageConfig.margins.right * 96) / 25.4;

    const safeX = marginLeftPx;
    const safeY = marginTopPx;
    const safeWidth =
      effectivePageWidth - marginLeftPx - marginRightPx;
    const safeHeight =
      pageConfig.pageHeight - marginTopPx - marginBottomPx;

    const absoluteY = getAbsoluteY(pageNumber, safeY);

    return (
      <div
        key={`safe-area-${pageNumber}`}
        className="absolute border-2 border-dashed border-green-500/40 pointer-events-none"
        style={{
          left: `${safeX}px`,
          top: `${absoluteY}px`,
          width: `${safeWidth}px`,
          height: `${safeHeight}px`,
          zIndex: 25, // Below margins
        }}
        title="Safe area - signatures can be placed here"
      />
    );
  };

  /**
   * Determine which pages to render overlays for
   * - If currentPageOnly: render only current page
   * - Otherwise: render all pages
   */
  const pagesToRender = currentPageOnly
    ? [currentPage]
    : Array.from({ length: pageCount }, (_, i) => i + 1);

  return (
    <div className="absolute inset-0 pointer-events-none z-[30]">
      {/* Render overlays for all specified pages */}
      {pagesToRender.map((pageNum) => (
        <div key={`page-overlays-${pageNum}`}>
          {/* Safe area highlight (green dashed border) */}
          {renderSafeArea(pageNum)}

          {/* Margin blockers (red semi-transparent areas) */}
          {renderPageMargins(pageNum)}
        </div>
      ))}

      {/* Legend/helper text */}
      <div className="fixed bottom-4 left-4 bg-white/90 dark:bg-slate-900/90 rounded-lg p-3 shadow-md border border-gray-200 dark:border-slate-700 text-xs z-50">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-red-500/40 border border-red-400" />
            <span className="text-foreground">Margin area (off-limits)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 border-2 border-dashed border-green-500/40" />
            <span className="text-foreground">Safe zone boundary</span>
          </div>
        </div>
      </div>
    </div>
  );
}
