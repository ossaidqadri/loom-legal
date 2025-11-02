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
  const availableSigners = signatureRequests?.filter(
    (req) => req.status === "pending"
  ) || [];

  return (
    <div
      className={cn(
        "fixed top-20 right-4 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 z-50 transition-all",
        isPlacementMode ? "w-80" : "w-auto"
      )}
    >
      {!isPlacementMode ? (
        /* Collapsed State - Just the button */
        <Button
          variant="outline"
          size="default"
          onClick={onTogglePlacementMode}
          className="w-full"
          disabled={!availableSigners.length}
        >
          <Plus className="size-4 mr-2" />
          Add Signature Zone
        </Button>
      ) : (
        /* Expanded State - Full placement controls */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PenTool className="size-5 text-blue-600 dark:text-blue-400" />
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
              <label className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
                Assign to Signer
              </label>
              <Select value={selectedEmail || ""} onValueChange={onSelectEmail}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a signer" />
                </SelectTrigger>
                <SelectContent>
                  {availableSigners.map((signer) => (
                    <SelectItem key={signer.id} value={signer.email}>
                      <div className="flex flex-col">
                        <span className="text-sm">{signer.email}</span>
                        {signer.userId && (
                          <span className="text-xs text-gray-500">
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
              <label className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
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
            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-md p-3">
              <p className="text-xs text-blue-900 dark:text-blue-100 leading-relaxed">
                <strong>Click and drag</strong> on the document to create a{" "}
                {selectedType} zone for <strong>{selectedEmail}</strong>.
              </p>
            </div>
          )}

          {/* Status */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
            <div className="text-xs text-gray-600 dark:text-gray-400">
              <span className="font-medium">Pending signers:</span>{" "}
              {availableSigners.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
