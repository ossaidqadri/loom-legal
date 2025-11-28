/**
 * ZoneClickPlacer Component
 * Allows clicking on a document to place signature zone dots with floating labels.
 * Features:
 * - Click to place a zone at that location
 * - Shows floating dot with signer name/label
 * - Real-time validation (green = valid, red = invalid)
 * - Safe area overlay shows margins
 */

import { useState, useRef, useCallback, useEffect } from "react";
import { useStore } from "@nanostores/react";
import { cn } from "@/lib/utils";
import { validateZonePosition, isInPageGap } from "@/lib/signature-blockers";
import {
  getPageRelativePosition,
  type PageDimensions,
} from "@/lib/signature-positioning";
import { SafeAreaOverlay } from "./safe-area-overlay";
import { editorUIState } from "@/state/editor";
import { nanoid } from "nanoid";
import type { Document } from "@/shared-types";

interface ZoneClickPlacerProps {
  isActive: boolean;
  selectedEmail: string | null;
  selectedType: "signature" | "initial";
  containerRef: React.RefObject<HTMLDivElement>;
  pageDimensions: PageDimensions;
  pageSettings: {
    pageWidth: number;
    pageHeight: number;
    margins: {
      top: number;
      right: number;
      bottom: number;
      left: number;
    };
  };
  pageCount: number;
  onZoneCreated: (
    zone: NonNullable<Document["signatureZones"]>[number],
  ) => void;
}

interface PlacementPreview {
  x: number;
  y: number;
}

export function ZoneClickPlacer({
  isActive,
  selectedEmail,
  selectedType,
  containerRef,
  pageDimensions,
  pageSettings,
  pageCount,
  onZoneCreated,
}: ZoneClickPlacerProps) {
  const uiState = useStore(editorUIState);
  const [preview, setPreview] = useState<PlacementPreview | null>(null);
  const [actualPageWidth, setActualPageWidth] = useState<number>(
    pageSettings.pageWidth,
  );
  const overlayRef = useRef<HTMLDivElement>(null);
  const pageWrapperRef = useRef<HTMLDivElement>(null);

  // Measure actual page width on mount
  useEffect(() => {
    if (pageWrapperRef.current) {
      const width = pageWrapperRef.current.offsetWidth;
      if (width > 0) {
        setActualPageWidth(width);
      }
    }
  }, []);

  /**
   * Handle mouse move - preview disabled (dots only appear on click)
   */
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    // Removed - preview not needed, only show zone on click
  }, []);

  /**
   * Handle click - place zone at clicked position
   */
  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isActive || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const scrollTop = containerRef.current.scrollTop;

      // Get click position relative to container
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top + scrollTop;

      console.log("Click coords - x:", x, "y:", y, "scrollTop:", scrollTop);
      console.log("Container rect:", rect);

      // Zone size: appropriately sized for new UI design
      const zoneWidth = 48;
      const zoneHeight = 48;

      // Position zone so the click point is at its center
      const zoneX = x - zoneWidth / 2;
      const zoneY = y - zoneHeight / 2;

      console.log("Zone position - x:", zoneX, "y:", zoneY);

      // Check if in page gap BEFORE converting coordinates
      if (isInPageGap(zoneY, zoneHeight, pageCount, pageDimensions)) {
        console.warn("Cannot place signature zone in page gap");
        return;
      }

      // Convert to page-relative coordinates
      const pageRelative = getPageRelativePosition(
        zoneX,
        zoneY,
        zoneWidth,
        zoneHeight,
        pageDimensions,
      );

      console.log("Page relative result:", pageRelative);

      // Validate position against blockers
      const validation = validateZonePosition(
        pageRelative.pageNumber,
        pageRelative.position,
        pageSettings.pageWidth,
        pageSettings.pageHeight,
        pageSettings.margins,
      );

      console.log("Validation result:", validation);

      if (!validation.isValid) {
        console.warn(
          validation.message || "Invalid position for signature zone",
        );
        return;
      }

      // Create the zone
      const assignedEmail = selectedEmail || "unassigned";
      const newZone: NonNullable<Document["signatureZones"]>[number] = {
        id: nanoid(),
        pageNumber: pageRelative.pageNumber,
        pageRelativePosition: pageRelative.position,
        assignedTo: {
          email: assignedEmail,
          name: assignedEmail === "unassigned" ? "Unassigned" : undefined,
        },
        type: selectedType,
        status: "pending",
      };

      console.log("Creating zone:", newZone);
      onZoneCreated(newZone);
    },
    [
      isActive,
      selectedEmail,
      selectedType,
      containerRef,
      pageDimensions,
      pageSettings,
      pageCount,
      onZoneCreated,
    ],
  );

  if (!isActive) return null;

  return (
    <div ref={pageWrapperRef} className="absolute inset-0">
      {/* Safe Area Overlay - Shows margins and safe zones */}
      <SafeAreaOverlay
        isVisible={uiState.showSafeAreaOverlay && isActive}
        pageDimensions={pageDimensions}
        pageConfig={pageSettings}
        pageCount={pageCount}
        renderedPageWidth={actualPageWidth}
      />

      {/* Overlay for capturing click events */}
      <div
        ref={overlayRef}
        className={cn(
          "absolute inset-0",
          isActive && "cursor-crosshair",
          "z-[45]",
        )}
        style={{
          pointerEvents: isActive ? "auto" : "none",
        }}
        onMouseMove={handleMouseMove}
        onClick={handleClick}
      />
    </div>
  );
}
