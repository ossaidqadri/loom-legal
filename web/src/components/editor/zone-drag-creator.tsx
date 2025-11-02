/**
 * ZoneDragCreator Component
 * Handles drag-to-create interaction for signature zones with real-time validation
 */

import { useState, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";
import { validateZonePosition, isInPageGap } from "@/lib/signature-blockers";
import { getPageRelativePosition, type PageDimensions } from "@/lib/signature-positioning";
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
  onZoneCreated: (zone: NonNullable<Document["signatureZones"]>[number]) => void;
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
    [isActive, containerRef]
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
    [dragState.isDrawing, containerRef]
  );

  const handleMouseUp = useCallback(() => {
    if (!dragState.isDrawing) return;

    const width = Math.abs(dragState.currentX - dragState.startX);
    const height = Math.abs(dragState.currentY - dragState.startY);

    // Minimum size threshold
    if (width < 50 || height < 30) {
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
      pageDimensions
    );

    // Check if in page gap
    if (isInPageGap(top, height, pageCount, pageDimensions)) {
      alert("Cannot place signature zone in page gap");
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
      pageSettings.margins
    );

    if (!validation.isValid) {
      alert(validation.message || "Invalid position for signature zone");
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

  return (
    <>
      {/* Overlay for capturing drag events */}
      <div
        ref={overlayRef}
        className={cn(
          "absolute inset-0 z-50",
          isActive && "cursor-crosshair"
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
          className="absolute border-2 border-blue-500 bg-blue-100/30 dark:bg-blue-900/30 rounded-md z-[51] pointer-events-none"
          style={{
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`,
          }}
        >
          <div className="absolute top-1 left-1 text-xs font-medium text-blue-700 dark:text-blue-300 bg-white/80 dark:bg-gray-900/80 px-2 py-0.5 rounded">
            {Math.round(width)} × {Math.round(height)}
          </div>
        </div>
      )}
    </>
  );
}
