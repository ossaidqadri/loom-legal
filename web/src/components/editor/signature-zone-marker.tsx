/**
 * SignatureZoneMarker Component
 * Renders signature zones using shadcn components - shows intuitive indicators when pending, signature image when signed
 */

import {
  Trash2,
  Check,
  User,
  CircleCheck,
  CircleDashed,
  MoreHorizontal,
  Lock,
  Unlock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Document } from "@/shared-types";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";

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
        canClick && "cursor-pointer",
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
      {/* Pending State - Using shadcn-styled indicator */}
      {!isSigned && (
        <div className="relative">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className={cn(
                    "flex items-center justify-center w-24 h-24 rounded-xl border-2 transition-all duration-200 shadow-md",
                    isUnassigned
                      ? "border-dashed border-gray-400 bg-gray-50 text-gray-500"
                      : isAssignedToCurrentUser
                        ? // Assigned to current user: Blue with subtle animation
                          "border-solid border-blue-500 bg-blue-50 text-blue-500 hover:shadow-lg hover:scale-105"
                        : // Assigned to someone else: Gray with subtle styling
                          "border-dashed border-gray-400 bg-gray-50 text-gray-500",
                  )}
                >
                  {isUnassigned ? (
                    <CircleDashed className="w-8 h-8" />
                  ) : (
                    <User className="w-8 h-8" />
                  )}
                </div>
              </TooltipTrigger>
              <TooltipContent
                side="top"
                className="bg-gray-800 text-white text-xs"
              >
                <div className="font-medium">
                  {isUnassigned
                    ? "Unassigned signature zone"
                    : `${zone.assignedTo.name || zone.assignedTo.email} - ${zone.type}`}
                </div>
                {!isUnassigned && isAssignedToCurrentUser && (
                  <div className="text-blue-300 mt-1">Click to sign</div>
                )}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Zone type indicator using shadcn badge */}
          <div className="absolute -bottom-2 -right-2">
            <Badge
              variant="secondary"
              className={cn(
                "rounded-full h-7 w-7 p-0 flex items-center justify-center text-[12px] font-bold",
                isAssignedToCurrentUser ? "text-white" : "bg-gray-300",
              )}
              style={
                isAssignedToCurrentUser
                  ? { backgroundColor: "var(--lexa-primary)" }
                  : {}
              }
            >
              {zone.type === "signature" ? "S" : "I"}
            </Badge>
          </div>
        </div>
      )}

      {/* Signed State - Clean presentation of signature */}
      {isSigned && (
        <div
          className="w-full h-full relative bg-white rounded-lg border overflow-hidden"
          style={{
            borderColor: isAssignedToCurrentUser
              ? "var(--lexa-primary)"
              : "#d1d5db",
          }}
        >
          {/* Signature image */}
          <img
            src={signature.dataUrl}
            alt="Signature"
            className="w-full h-full object-contain p-1"
          />

          {/* Signed indicator using shadcn badge */}
          <div className="absolute top-1 right-1">
            <Badge
              variant="secondary"
              className="text-white rounded-full p-1"
              style={{ backgroundColor: "var(--lexa-primary)" }}
            >
              <Check className="w-3 h-3" />
            </Badge>
          </div>
        </div>
      )}

      {/* Action menu (only for owner/editor) using shadcn components */}
      {canDelete && (
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full p-0 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
            >
              <MoreHorizontal className="h-5 w-5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-2" side="left" align="end">
            <div className="flex flex-col gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-sm h-8 text-red-600 hover:text-red-700"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete?.();
                }}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
