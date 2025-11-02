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
        canClick && "cursor-pointer hover:scale-[1.02]"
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
      {/* Pending State - Empty Box with Label */}
      {!isSigned && (
        <div
          className={cn(
            "w-full h-full border-2 border-dashed rounded-md flex flex-col items-center justify-center p-2 transition-colors",
            isUnassigned
              ? "border-muted-foreground bg-muted/50 dark:bg-muted/20"
              : isAssignedToCurrentUser
              ? "border-primary bg-primary/10 hover:bg-primary/20 hover:border-primary/80"
              : "border-border bg-muted/30"
          )}
        >
          <div className="text-center text-xs font-medium text-foreground">
            {isUnassigned
              ? "Unassigned"
              : zone.assignedTo.name || zone.assignedTo.email}
          </div>
          <div className="text-center text-xs text-muted-foreground mt-1">
            {isUnassigned
              ? "Assign when sharing document"
              : zone.label || (zone.type === "signature" ? "Sign here" : "Initial here")}
          </div>
          {isAssignedToCurrentUser && !isUnassigned && (
            <div className="text-center text-xs text-primary mt-2 font-medium">
              Click to sign
            </div>
          )}
        </div>
      )}

      {/* Signed State - Signature Image */}
      {isSigned && (
        <div className="w-full h-full relative">
          <img
            src={signature.dataUrl}
            alt="Signature"
            className="w-full h-full object-contain"
          />
          {/* Signed indicator badge */}
          <div className="absolute top-1 right-1 bg-green-500 text-white rounded-full p-1 shadow-sm">
            <Check className="size-3" />
          </div>
        </div>
      )}

      {/* Delete button (only for owner/editor) */}
      {canDelete && (
        <Button
          variant="destructive"
          size="icon-sm"
          className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.();
          }}
        >
          <Trash2 className="size-3" />
        </Button>
      )}
    </div>
  );
}
