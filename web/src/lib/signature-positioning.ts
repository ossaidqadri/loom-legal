/**
 * Signature positioning utilities
 * Converts page-relative coordinates to absolute positions for rendering
 */

import type { Document } from "@/shared-types";

export interface SignatureZone {
  id: string;
  pageNumber: number;
  pageRelativePosition: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  assignedTo: {
    email: string;
    name?: string;
  };
  type: "signature" | "initial";
  label?: string;
  status: "pending" | "signed";
  signedAt?: Date | string;
}

export interface AbsolutePosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PageDimensions {
  pageHeight: number;
  pageGap: number;
}

/**
 * Get standard page dimensions based on page settings
 * Defaults to Letter size (8.5" × 11" @ 96 DPI)
 */
export function getPageDimensions(pageSettings?: any): PageDimensions {
  // Default to Letter size @ 96 DPI
  const pageHeight = pageSettings?.pageHeight ?? 1056; // 11" × 96 DPI
  const pageGap = pageSettings?.pageGap ?? 20;

  return { pageHeight, pageGap };
}

/**
 * Convert page-relative coordinates to absolute position
 * for rendering in the editor container
 */
export function getAbsolutePosition(
  zone: SignatureZone,
  pageDimensions: PageDimensions,
): AbsolutePosition {
  const { pageHeight, pageGap } = pageDimensions;

  // Calculate Y offset from top of container
  // Each page adds: pageHeight + pageGap
  // Page 1 (pageNumber=1) starts at Y=0
  // Page 2 (pageNumber=2) starts at Y=(pageHeight + pageGap)
  const pageOffset = (zone.pageNumber - 1) * (pageHeight + pageGap);
  const absoluteY = pageOffset + zone.pageRelativePosition.y;

  return {
    x: zone.pageRelativePosition.x,
    y: absoluteY,
    width: zone.pageRelativePosition.width,
    height: zone.pageRelativePosition.height,
  };
}

/**
 * Convert absolute container coordinates to page-relative coordinates
 * Used when creating new zones via click/drag
 */
export function getPageRelativePosition(
  absoluteX: number,
  absoluteY: number,
  width: number,
  height: number,
  pageDimensions: PageDimensions,
): {
  pageNumber: number;
  position: { x: number; y: number; width: number; height: number };
} {
  const { pageHeight, pageGap } = pageDimensions;

  // Calculate which page this Y coordinate falls on
  const pageAndGapHeight = pageHeight + pageGap;
  let pageNumber = Math.floor(absoluteY / pageAndGapHeight) + 1;

  // Calculate Y position within the page
  const pageStartY = (pageNumber - 1) * pageAndGapHeight;
  const yInPage = absoluteY - pageStartY;

  // If the position is in the gap between pages, move to next page
  if (yInPage > pageHeight) {
    pageNumber++;
    const newPageStartY = (pageNumber - 1) * pageAndGapHeight;
    const newYInPage = absoluteY - newPageStartY;

    return {
      pageNumber,
      position: {
        x: absoluteX,
        y: Math.max(0, newYInPage),
        width,
        height,
      },
    };
  }

  return {
    pageNumber,
    position: {
      x: absoluteX,
      y: yInPage,
      width,
      height,
    },
  };
}

/**
 * Calculate total document height based on page count
 * Used for bounding the signature plane
 */
export function getTotalDocumentHeight(
  pageCount: number,
  pageDimensions: PageDimensions,
): number {
  const { pageHeight, pageGap } = pageDimensions;

  // Total height = (pageCount × pageHeight) + ((pageCount - 1) × pageGap)
  return pageCount * pageHeight + Math.max(0, pageCount - 1) * pageGap;
}

/**
 * Get all zones for a specific user by email
 */
export function getZonesForUser(
  zones: SignatureZone[] | undefined,
  userEmail: string,
): SignatureZone[] {
  if (!zones) return [];
  return zones.filter((zone) => zone.assignedTo.email === userEmail);
}

/**
 * Get matching signature for a zone
 * Matches by email and type (signature vs initial)
 */
export function getSignatureForZone(
  zone: SignatureZone,
  // @ts-ignore
  signatures: Document["signatures"],
  // @ts-ignore
): Document["signatures"][number] | undefined {
  if (!signatures) return undefined;

  // @ts-ignore
  return signatures.find(
    (sig) =>
      sig.signedBy.email === zone.assignedTo.email && sig.type === zone.type,
  );
}

/**
 * Check if all zones assigned to a user are signed
 */
export function areAllUserZonesSigned(
  zones: SignatureZone[] | undefined,
  userEmail: string,
): boolean {
  const userZones = getZonesForUser(zones, userEmail);
  if (userZones.length === 0) return false;

  return userZones.every((zone) => zone.status === "signed");
}

/**
 * Check if all zones in the document are signed
 */
export function areAllZonesSigned(zones: SignatureZone[] | undefined): boolean {
  if (!zones || zones.length === 0) return false;
  return zones.every((zone) => zone.status === "signed");
}
