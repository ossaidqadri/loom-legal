/**
 * SignatureZoneMarker Component
 * Renders signature zones - shows empty box when pending, signature image when signed
 */

import { Trash2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Document } from "@/shared-types";

interface SignatureZoneMarkerProps {
  zone: NonNullable<Document["signatureZones"]>[number];
  signature?: NonNullable<Document["signatures"]>[number];
  absolutePosition: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  isAssignedToCurrentUser: boolean;
  canDelete: boolean;
  onClick?: () => void;
  onDelete?: () => void;
}

export function SignatureZoneMarker({
  zone,
  signature,
  absolutePosition,
  isAssignedToCurrentUser,
  canDelete,
  onClick,
  onDelete,
}: SignatureZoneMarkerProps) {
  const isSigned = zone.status === "signed" && signature;
  const isUnassigned = zone.assignedTo.email === "unassigned";
  const canClick = isAssignedToCurrentUser && !isSigned && !isUnassigned;

  return (
    <div
      className={cn(
        "absolute group transition-all",
        canClick && "cursor-pointer hover:shadow-lg"
      )}
      style={{
        left: `${absolutePosition.x}px`,
        top: `${absolutePosition.y}px`,
        width: `${absolutePosition.width}px`,
        height: `${absolutePosition.height}px`,
        zIndex: 40,
      }}
      onClick={canClick ? onClick : undefined}
    >
      {/* Pending State - Empty Box with Enhanced Styling */}
      {!isSigned && (
        <div
          className={cn(
            "w-full h-full rounded-md flex flex-col items-center justify-center p-2.5 transition-all duration-200 border-2",
            isUnassigned
              ? "border-dashed border-slate-400 bg-slate-100/40 dark:bg-slate-800/30 shadow-sm"
              : isAssignedToCurrentUser
              ? // Assigned to current user: Bold blue, clickable state
                "border-solid border-blue-500 bg-blue-50/60 dark:bg-blue-950/40 shadow-md hover:shadow-lg hover:border-blue-600 hover:bg-blue-100/70 dark:hover:bg-blue-900/50"
              : // Assigned to someone else: Muted gray
                "border-dashed border-slate-300 bg-slate-50/50 dark:bg-slate-800/20 shadow-sm"
          )}
        >
          {/* Main label - email or name */}
          <div className="text-center text-xs font-semibold text-foreground leading-tight">
            {isUnassigned
              ? "Unassigned"
              : zone.assignedTo.name || zone.assignedTo.email}
          </div>

          {/* Secondary label - action or description */}
          <div className="text-center text-xs text-muted-foreground mt-1.5 font-medium">
            {isUnassigned
              ? "Assign when sharing"
              : zone.label || (zone.type === "signature" ? "Sign here" : "Initial")}
          </div>

          {/* Call-to-action for assigned user */}
          {isAssignedToCurrentUser && !isUnassigned && (
            <div className="text-center text-xs font-bold text-blue-600 dark:text-blue-400 mt-2 px-2 py-1 bg-blue-100/60 dark:bg-blue-950/60 rounded">
              ↓ Click to sign
            </div>
          )}

          {/* Zone type badge (small indicator) */}
          <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-slate-200/70 dark:bg-slate-700/70 rounded text-xs font-medium text-slate-700 dark:text-slate-300">
            {zone.type === "signature" ? "Sig" : "Init"}
          </div>
        </div>
      )}

      {/* Signed State - Signature Image with Enhanced Visual */}
      {isSigned && (
        <div className="w-full h-full relative bg-white/50 dark:bg-slate-900/50 rounded-md border border-green-300/50 shadow-md overflow-hidden">
          {/* Signature image */}
          <img
            src={signature.dataUrl}
            alt="Signature"
            className="w-full h-full object-contain p-1"
          />

          {/* Signed indicator badge - positioned top-right with glow effect */}
          <div className="absolute top-2 right-2 flex items-center gap-1 bg-green-500 text-white rounded-full px-2 py-1 shadow-lg text-xs font-medium">
            <Check className="size-3.5" />
            Signed
          </div>

          {/* Signed date/info tooltip on hover */}
          {zone.signedAt && (
            <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/60 text-white text-xs px-2 py-1 rounded whitespace-nowrap overflow-hidden text-ellipsis">
              {new Date(zone.signedAt).toLocaleDateString()}
            </div>
          )}
        </div>
      )}

      {/* Delete button (only for owner/editor) - improved visibility */}
      {canDelete && (
        <Button
          variant="destructive"
          size="icon-sm"
          className="absolute -top-3 -right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shadow-lg hover:shadow-xl"
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.();
          }}
        >
          <Trash2 className="size-3.5" />
        </Button>
      )}
    </div>
  );
}
