/**
 * Signature zone blocking system
 * Validates zone placement against four blocker types:
 * 1. Margin zones
 * 2. Page gaps
 * 3. Content regions
 * 4. Reserved areas (headers/footers)
 */

import { inchesToPixels } from "./page-config";
import type { PageDimensions } from "./signature-positioning";

export interface Rectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PageMargins {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface BlockedRegion extends Rectangle {
  type: "margin" | "page-gap" | "content" | "reserved";
  label?: string;
}

export interface ValidationResult {
  isValid: boolean;
  blockedBy?: BlockedRegion[];
  message?: string;
}

/**
 * Check if two rectangles overlap
 */
function rectanglesOverlap(rect1: Rectangle, rect2: Rectangle): boolean {
  return !(
    rect1.x + rect1.width <= rect2.x ||
    rect2.x + rect2.width <= rect1.x ||
    rect1.y + rect1.height <= rect2.y ||
    rect2.y + rect2.height <= rect1.y
  );
}

/**
 * Generate margin blocker regions for a specific page
 * Returns blocked regions in page-relative coordinates
 */
export function getMarginBlockers(
  pageNumber: number,
  pageWidth: number,
  pageHeight: number,
  margins: { top: number; right: number; bottom: number; left: number }, // in inches
): BlockedRegion[] {
  const marginTopPx = inchesToPixels(margins.top);
  const marginRightPx = inchesToPixels(margins.right);
  const marginBottomPx = inchesToPixels(margins.bottom);
  const marginLeftPx = inchesToPixels(margins.left);

  return [
    // Top margin
    {
      x: 0,
      y: 0,
      width: pageWidth,
      height: marginTopPx,
      type: "margin",
      label: "Top margin",
    },
    // Bottom margin
    {
      x: 0,
      y: pageHeight - marginBottomPx,
      width: pageWidth,
      height: marginBottomPx,
      type: "margin",
      label: "Bottom margin",
    },
    // Left margin
    {
      x: 0,
      y: 0,
      width: marginLeftPx,
      height: pageHeight,
      type: "margin",
      label: "Left margin",
    },
    // Right margin
    {
      x: pageWidth - marginRightPx,
      y: 0,
      width: marginRightPx,
      height: pageHeight,
      type: "margin",
      label: "Right margin",
    },
  ];
}

/**
 * Generate page gap blocker regions
 * These are the spaces between pages
 * Returns blocked regions in absolute container coordinates
 */
export function getPageGapBlockers(
  pageCount: number,
  pageDimensions: PageDimensions,
): BlockedRegion[] {
  const { pageHeight, pageGap } = pageDimensions;
  const blockers: BlockedRegion[] = [];

  // Gap exists between each pair of pages
  for (let i = 1; i < pageCount; i++) {
    const gapStartY = i * pageHeight + (i - 1) * pageGap;

    blockers.push({
      x: 0,
      y: gapStartY,
      width: 9999, // Full width
      height: pageGap,
      type: "page-gap",
      label: `Gap between page ${i} and ${i + 1}`,
    });
  }

  return blockers;
}

/**
 * Generate header/footer blocker regions for a specific page
 * Returns blocked regions in page-relative coordinates
 */
export function getReservedAreaBlockers(
  pageNumber: number,
  pageWidth: number,
  pageHeight: number,
  headerHeight: number = 0, // pixels
  footerHeight: number = 0, // pixels
): BlockedRegion[] {
  const blockers: BlockedRegion[] = [];

  if (headerHeight > 0) {
    blockers.push({
      x: 0,
      y: 0,
      width: pageWidth,
      height: headerHeight,
      type: "reserved",
      label: "Header area",
    });
  }

  if (footerHeight > 0) {
    blockers.push({
      x: 0,
      y: pageHeight - footerHeight,
      width: pageWidth,
      height: footerHeight,
      type: "reserved",
      label: "Footer area",
    });
  }

  return blockers;
}

/**
 * Validate if a zone position is valid (not overlapping any blockers)
 * Checks in page-relative coordinates
 */
export function validateZonePosition(
  pageNumber: number,
  pageRelativePosition: Rectangle,
  pageWidth: number,
  pageHeight: number,
  margins: PageMargins,
  headerHeight: number = 0,
  footerHeight: number = 0,
): ValidationResult {
  const blockedRegions: BlockedRegion[] = [];

  // 1. Check margin blockers
  const marginBlockers = getMarginBlockers(
    pageNumber,
    pageWidth,
    pageHeight,
    margins,
  );
  for (const blocker of marginBlockers) {
    if (rectanglesOverlap(pageRelativePosition, blocker)) {
      blockedRegions.push(blocker);
    }
  }

  // 2. Check reserved area blockers (headers/footers)
  const reservedBlockers = getReservedAreaBlockers(
    pageNumber,
    pageWidth,
    pageHeight,
    headerHeight,
    footerHeight,
  );
  for (const blocker of reservedBlockers) {
    if (rectanglesOverlap(pageRelativePosition, blocker)) {
      blockedRegions.push(blocker);
    }
  }

  // 3. Check if zone extends beyond page boundaries
  if (
    pageRelativePosition.x < 0 ||
    pageRelativePosition.y < 0 ||
    pageRelativePosition.x + pageRelativePosition.width > pageWidth ||
    pageRelativePosition.y + pageRelativePosition.height > pageHeight
  ) {
    return {
      isValid: false,
      message: "Signature zone extends beyond page boundaries",
    };
  }

  if (blockedRegions.length > 0) {
    const blockerTypes = blockedRegions
      .map((b) => b.label || b.type)
      .join(", ");
    return {
      isValid: false,
      blockedBy: blockedRegions,
      message: `Cannot place signature zone: overlaps with ${blockerTypes}`,
    };
  }

  return { isValid: true };
}

/**
 * Validate if a zone position (in absolute coordinates) is in a page gap
 */
export function isInPageGap(
  absoluteY: number,
  height: number,
  pageCount: number,
  pageDimensions: PageDimensions,
): boolean {
  const gapBlockers = getPageGapBlockers(pageCount, pageDimensions);

  const zoneRect: Rectangle = {
    x: 0,
    y: absoluteY,
    width: 100,
    height: height,
  };

  return gapBlockers.some((blocker) => rectanglesOverlap(zoneRect, blocker));
}

/**
 * Find the nearest valid position for a zone
 * Attempts to adjust position to avoid blockers
 */
export function findNearestValidPosition(
  pageNumber: number,
  desiredPosition: Rectangle,
  pageWidth: number,
  pageHeight: number,
  margins: PageMargins,
  headerHeight: number = 0,
  footerHeight: number = 0,
): Rectangle | null {
  // Try original position first
  const validation = validateZonePosition(
    pageNumber,
    desiredPosition,
    pageWidth,
    pageHeight,
    margins,
    headerHeight,
    footerHeight,
  );

  if (validation.isValid) {
    return desiredPosition;
  }

  // Try moving down by margin increments
  const marginTopPx = inchesToPixels(margins.top);
  const marginBottomPx = inchesToPixels(margins.bottom);

  const tryPositions: Rectangle[] = [
    // Move just below top margin
    {
      ...desiredPosition,
      y: marginTopPx + 10,
    },
    // Move just above bottom margin
    {
      ...desiredPosition,
      y: pageHeight - marginBottomPx - desiredPosition.height - 10,
    },
    // Center vertically in content area
    {
      ...desiredPosition,
      y:
        marginTopPx +
        (pageHeight - marginTopPx - marginBottomPx - desiredPosition.height) /
          2,
    },
  ];

  for (const tryPos of tryPositions) {
    const tryValidation = validateZonePosition(
      pageNumber,
      tryPos,
      pageWidth,
      pageHeight,
      margins,
      headerHeight,
      footerHeight,
    );
    if (tryValidation.isValid) {
      return tryPos;
    }
  }

  return null;
}

/**
 * Get all blocked regions for visualization
 * Useful for showing users where they cannot place zones
 */
export function getAllBlockedRegions(
  pageNumber: number,
  pageWidth: number,
  pageHeight: number,
  margins: PageMargins,
  headerHeight: number = 0,
  footerHeight: number = 0,
): BlockedRegion[] {
  return [
    ...getMarginBlockers(pageNumber, pageWidth, pageHeight, margins),
    ...getReservedAreaBlockers(
      pageNumber,
      pageWidth,
      pageHeight,
      headerHeight,
      footerHeight,
    ),
  ];
}
