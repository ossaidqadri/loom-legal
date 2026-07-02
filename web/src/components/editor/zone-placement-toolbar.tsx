/**
 * ZonePlacementToolbar Component
 * Allows document owners to create signature zones and assign them to signers
 */

import { PenTool, X, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Document } from "@/shared-types";

interface ZonePlacementToolbarProps {
  isPlacementMode: boolean;
  selectedEmail: string | null;
  selectedType: "signature" | "initial";
  signatureRequests: Document["signatureRequests"];
  onTogglePlacementMode: () => void;
  onSelectEmail: (email: string) => void;
  onSelectType: (type: "signature" | "initial") => void;
}

export function ZonePlacementToolbar({
  isPlacementMode,
  selectedEmail,
  selectedType,
  signatureRequests,
  onTogglePlacementMode,
  onSelectEmail,
  onSelectType,
}: ZonePlacementToolbarProps) {
  const availableSigners =
    signatureRequests?.filter((req) => req.status === "pending") || [];

  return (
    <div
      className={cn(
        "fixed top-20 right-4 bg-card rounded-lg shadow-lg border border-border p-4 z-50 transition-all",
        isPlacementMode ? "w-80" : "w-auto",
      )}
    >
      {!isPlacementMode ? (
        /* Collapsed State - Just the button */
        <Button
          variant="outline"
          size="default"
          onClick={onTogglePlacementMode}
          className="w-full"
        >
          <Plus className="size-4 mr-2" />
          Add Signature Zone
        </Button>
      ) : (
        /* Expanded State - Full placement controls */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PenTool className="size-5 text-primary" />
              <h3 className="font-semibold text-sm">Place Signature Zone</h3>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onTogglePlacementMode}
            >
              <X className="size-4" />
            </Button>
          </div>

          <div className="space-y-3">
            {/* Signer Selection */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                Assign to Signer
              </label>
              <Select value={selectedEmail || ""} onValueChange={onSelectEmail}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a signer or leave unassigned" />
                </SelectTrigger>
                <SelectContent>
                  {/* Unassigned option */}
                  <SelectItem value="unassigned">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">Unassigned</span>
                      <span className="text-xs text-muted-foreground">
                        Assign later when sharing
                      </span>
                    </div>
                  </SelectItem>
                  {availableSigners.length > 0 &&
                    availableSigners.map((signer) => (
                      <SelectItem key={signer.id} value={signer.email}>
                        <div className="flex flex-col">
                          <span className="text-sm">{signer.email}</span>
                          {signer.userId && (
                            <span className="text-xs text-muted-foreground">
                              User ID: {signer.userId.slice(0, 8)}...
                            </span>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {/* Type Selection */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                Signature Type
              </label>
              <div className="flex gap-2">
                <Button
                  variant={selectedType === "signature" ? "default" : "outline"}
                  size="sm"
                  onClick={() => onSelectType("signature")}
                  className="flex-1"
                >
                  Signature
                </Button>
                <Button
                  variant={selectedType === "initial" ? "default" : "outline"}
                  size="sm"
                  onClick={() => onSelectType("initial")}
                  className="flex-1"
                >
                  Initial
                </Button>
              </div>
            </div>
          </div>

          {/* Instructions */}
          {selectedEmail && (
            <div className="bg-muted border border-border rounded-md p-3">
              <p className="text-xs text-foreground leading-relaxed">
                <strong>Click and drag</strong> on the document to create a{" "}
                {selectedType} zone
                {selectedEmail !== "unassigned" && (
                  <>
                    {" "}
                    for <strong>{selectedEmail}</strong>
                  </>
                )}
                .
                {selectedEmail === "unassigned" && (
                  <span className="block mt-1 text-muted-foreground">
                    You can assign it to a signer later.
                  </span>
                )}
              </p>
            </div>
          )}

          {/* Status */}
          <div className="border-t border-border pt-3">
            <div className="text-xs text-muted-foreground">
              <span className="font-medium">Pending signers:</span>{" "}
              {availableSigners.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
