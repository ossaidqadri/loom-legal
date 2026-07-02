/**
 * ZoneDragCreator Component
 * Handles drag-to-create interaction for signature zones with real-time validation.
 * Features:
 * - Drag-to-create rectangular signature zones on the document
 * - Real-time validation against margin blockers and page gaps
 * - Visual feedback showing valid/invalid zones with size indicator
 * - Integrates SafeAreaOverlay to visualize margins during placement
 */

import { useState, useRef, useCallback } from "react";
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

interface DragState {
  isDrawing: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

interface ZoneDragCreatorProps {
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

export function ZoneDragCreator({
  isActive,
  selectedEmail,
  selectedType,
  containerRef,
  pageDimensions,
  pageSettings,
  pageCount,
  onZoneCreated,
}: ZoneDragCreatorProps) {
  const uiState = useStore(editorUIState);
  const [dragState, setDragState] = useState<DragState>({
    isDrawing: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
  });

  const overlayRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      // Allow creating zones even without an email selected (unassigned zones)
      if (!isActive || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const scrollTop = containerRef.current.scrollTop;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top + scrollTop;

      setDragState({
        isDrawing: true,
        startX: x,
        startY: y,
        currentX: x,
        currentY: y,
      });
    },
    [isActive, containerRef],
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!dragState.isDrawing || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const scrollTop = containerRef.current.scrollTop;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top + scrollTop;

      setDragState((prev) => ({
        ...prev,
        currentX: x,
        currentY: y,
      }));
    },
    [dragState.isDrawing, containerRef],
  );

  const handleMouseUp = useCallback(() => {
    if (!dragState.isDrawing) return;

    const width = Math.abs(dragState.currentX - dragState.startX);
    const height = Math.abs(dragState.currentY - dragState.startY);

    // Minimum size threshold
    if (width < 48 || height < 48) {
      setDragState({
        isDrawing: false,
        startX: 0,
        startY: 0,
        currentX: 0,
        currentY: 0,
      });
      return;
    }

    const left = Math.min(dragState.startX, dragState.currentX);
    const top = Math.min(dragState.startY, dragState.currentY);

    // Convert to page-relative coordinates
    const pageRelative = getPageRelativePosition(
      left,
      top,
      width,
      height,
      pageDimensions,
    );

    // Check if in page gap
    if (isInPageGap(top, height, pageCount, pageDimensions)) {
      // Instead of alert, show visual feedback with toast in future
      console.warn("Cannot place signature zone in page gap");
      setDragState({
        isDrawing: false,
        startX: 0,
        startY: 0,
        currentX: 0,
        currentY: 0,
      });
      return;
    }

    // Validate position against blockers
    const validation = validateZonePosition(
      pageRelative.pageNumber,
      pageRelative.position,
      pageSettings.pageWidth,
      pageSettings.pageHeight,
      pageSettings.margins,
    );

    if (!validation.isValid) {
      // Log validation error instead of alert (can integrate with toast later)
      console.warn(validation.message || "Invalid position for signature zone");
      setDragState({
        isDrawing: false,
        startX: 0,
        startY: 0,
        currentX: 0,
        currentY: 0,
      });
      return;
    }

    // Create the zone with proper email handling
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

    onZoneCreated(newZone);

    // Reset drag state
    setDragState({
      isDrawing: false,
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
    });
  }, [
    dragState,
    selectedEmail, // Still needed for assignedEmail calculation
    selectedType,
    pageDimensions,
    pageSettings,
    pageCount,
    onZoneCreated,
  ]);

  if (!isActive) return null;

  const width = Math.abs(dragState.currentX - dragState.startX);
  const height = Math.abs(dragState.currentY - dragState.startY);
  const left = Math.min(dragState.startX, dragState.currentX);
  const top = Math.min(dragState.startY, dragState.currentY);

  // Validate current drag position (for visual feedback)
  let isValidPosition = false;
  if (width >= 48 && height >= 48 && !dragState.isDrawing) {
    const pageRelative = getPageRelativePosition(
      left,
      top,
      width,
      height,
      pageDimensions,
    );
    const validation = validateZonePosition(
      pageRelative.pageNumber,
      pageRelative.position,
      pageSettings.pageWidth,
      pageSettings.pageHeight,
      pageSettings.margins,
    );
    const inPageGap = isInPageGap(top, height, pageCount, pageDimensions);
    isValidPosition = validation.isValid && !inPageGap;
  }

  return (
    <>
      {/* Safe Area Overlay - Shows margins and safe zones */}
      <SafeAreaOverlay
        isVisible={uiState.showSafeAreaOverlay && isActive}
        pageDimensions={pageDimensions}
        pageConfig={pageSettings}
        pageCount={pageCount}
      />

      {/* Overlay for capturing drag events */}
      <div
        ref={overlayRef}
        className={cn(
          "absolute inset-0",
          isActive && "cursor-crosshair",
          "z-[45]", // Above safe area overlay, below drag preview
        )}
        style={{
          pointerEvents: isActive ? "auto" : "none",
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      />

      {/* Preview rectangle while dragging */}
      {dragState.isDrawing && width > 0 && height > 0 && (
        <div
          className="absolute rounded-md z-[46] pointer-events-none border-2 transition-colors"
          style={{
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`,
            borderColor: isValidPosition ? "var(--lexa-primary)" : "#3b82f6",
            backgroundColor: isValidPosition
              ? "var(--lexa-primary)"
              : "#3b82f6",
          }}
        >
          {/* Size indicator badge */}
          <div className="absolute top-2 left-2 text-xs font-semibold text-white bg-black/70 px-2 py-1 rounded-sm">
            {Math.round(width)}×{Math.round(height)} px
          </div>

          {/* Validation indicator */}
          {width >= 48 && height >= 48 && (
            <div className="absolute bottom-2 right-2 text-xs font-medium">
              {isValidPosition ? (
                <span
                  className="text-white px-2 py-0.5 rounded-sm"
                  style={{ backgroundColor: "var(--lexa-primary)" }}
                >
                  ✓ Valid
                </span>
              ) : (
                <span className="bg-red-500/80 text-white px-2 py-0.5 rounded-sm">
                  ✗ Invalid
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
