/**
 * SignatureSidebar Component
 * Provides a dedicated sidebar for managing signature zones and placement mode.
 * Follows the same design pattern as CommentsSidebar and EditorAIChatPanel for consistency.
 *
 * Features:
 * - Toggle signature placement mode (drag-to-create zones)
 * - Select target signer from pending signature requests
 * - Choose signature type (signature or initial)
 * - Toggle safe area overlay visibility
 * - Responsive 320px fixed sidebar with smooth transitions
 *
 * State Management:
 * - Uses nanostores (editorUIState) for managing:
 *   - isSignatureSidebarOpen: sidebar visibility
 *   - isSignaturePlacementMode: whether user can drag-to-create zones
 *   - selectedSignerEmail: who the signature zone is for
 *   - selectedSignatureType: signature vs initial
 *   - showSafeAreaOverlay: visibility of margin guides
 */

import { useStore } from "@nanostores/react";
import { PenTool, X, Eye, EyeOff } from "lucide-react";
import type React from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { editorUIState, editorActions } from "@/state/editor";
import type { Document } from "@/shared-types";

interface SignatureSidebarProps {
  /** Signature requests from the document */
  signatureRequests: Document["signatureRequests"];
  /** Callback when a zone is created via drag interaction */
  onZoneCreated?: () => void;
}

export const SignatureSidebar: React.FC<SignatureSidebarProps> = ({
  signatureRequests,
  onZoneCreated,
}) => {
  const uiState = useStore(editorUIState);

  // Filter to only pending signature requests
  const pendingSigners = (signatureRequests || []).filter(
    (req) => req.status === "pending"
  );

  /**
   * Handle placement mode toggle
   * When enabled, user can drag-to-create signature zones on document
   */
  const handleTogglePlacementMode = () => {
    editorActions.setSignaturePlacementMode(
      !uiState.isSignaturePlacementMode
    );
  };

  /**
   * Handle signer selection
   * Updates the email to assign zones to
   */
  const handleSelectSigner = (email: string) => {
    editorActions.setSelectedSignerEmail(
      email === "unassigned" ? "unassigned" : email
    );
  };

  /**
   * Handle signature type selection
   * Switches between "signature" and "initial" types
   */
  const handleSelectType = (type: "signature" | "initial") => {
    editorActions.setSelectedSignatureType(type);
  };

  /**
   * Handle safe area overlay toggle
   * Shows/hides margin guides and safe zones
   */
  const handleToggleSafeArea = () => {
    editorActions.toggleSafeAreaOverlay();
  };

  return (
    <div
      className={cn(
        "fixed top-0 right-0 h-full w-80 bg-background border-l border-border shadow-lg transition-transform duration-300 ease-in-out z-50 flex flex-col",
        uiState.isSignatureSidebarOpen
          ? "translate-x-0"
          : "translate-x-full"
      )}
    >
      {/* ===== HEADER ===== */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <PenTool className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Signatures</h3>
            <p className="text-xs text-muted-foreground">
              {pendingSigners.length} pending
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            // When closing the sidebar, also disable placement mode to avoid leaving editor in signing state
            editorActions.setSignaturePlacementMode(false);
            editorActions.setSignatureSidebarOpen(false);
          }}
          className="h-8 w-8 p-0"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* ===== CONTENT ===== */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Placement Mode Toggle */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium">Zone Placement</label>
            <Button
              variant={
                uiState.isSignaturePlacementMode ? "default" : "outline"
              }
              size="sm"
              onClick={handleTogglePlacementMode}
              className="h-8 px-3 text-xs"
            >
              {uiState.isSignaturePlacementMode ? "Active" : "Off"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {uiState.isSignaturePlacementMode
              ? "Click and drag on document to create zones"
              : "Enable to start placing signature zones"}
          </p>
        </div>

        {/* Signer Selection - Always visible when sidebar open */}
        <div className="border-t border-border pt-4">
          <label className="text-xs font-medium text-muted-foreground block mb-2">
            Assign to Signer
          </label>
          <Select
            value={uiState.selectedSignerEmail || ""}
            onValueChange={handleSelectSigner}
            disabled={!uiState.isSignaturePlacementMode}
          >
            <SelectTrigger className="w-full h-9 text-sm">
              <SelectValue placeholder="Select a signer..." />
            </SelectTrigger>
            <SelectContent>
              {/* Unassigned option */}
              <SelectItem value="unassigned">
                <div className="flex flex-col">
                  <span className="text-sm">Unassigned</span>
                  <span className="text-xs text-muted-foreground">
                    Assign later
                  </span>
                </div>
              </SelectItem>

              {/* Pending signers */}
              {pendingSigners.length > 0 &&
                pendingSigners.map((signer) => (
                  <SelectItem key={signer.id} value={signer.email}>
                    <div className="flex flex-col">
                      <span className="text-sm">{signer.email}</span>
                    </div>
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          {pendingSigners.length === 0 && (
            <p className="text-xs text-muted-foreground mt-2">
              No pending signers - share the document to add them
            </p>
          )}
        </div>

        {/* Signature Type Selection - Always visible when sidebar open */}
        <div className="border-t border-border pt-4">
          <label className="text-xs font-medium text-muted-foreground block mb-2">
            Signature Type
          </label>
          <div className="flex gap-2">
            <Button
              variant={
                uiState.selectedSignatureType === "signature"
                  ? "default"
                  : "outline"
              }
              size="sm"
              onClick={() => handleSelectType("signature")}
              className="flex-1 h-9 text-xs"
              disabled={!uiState.isSignaturePlacementMode}
            >
              Signature
            </Button>
            <Button
              variant={
                uiState.selectedSignatureType === "initial"
                  ? "default"
                  : "outline"
              }
              size="sm"
              onClick={() => handleSelectType("initial")}
              className="flex-1 h-9 text-xs"
              disabled={!uiState.isSignaturePlacementMode}
            >
              Initial
            </Button>
          </div>
        </div>

        {/* Safe Area Overlay Toggle */}
        <div className="border-t border-border pt-4">
          <label className="text-xs font-medium text-muted-foreground block mb-2">
            Visual Guides
          </label>
          <Button
            variant={uiState.showSafeAreaOverlay ? "default" : "outline"}
            size="sm"
            onClick={handleToggleSafeArea}
            className="w-full h-9 text-xs flex items-center justify-center gap-2"
            disabled={!uiState.isSignaturePlacementMode}
          >
            {uiState.showSafeAreaOverlay ? (
              <>
                <Eye className="w-4 h-4" />
                Guides Visible
              </>
            ) : (
              <>
                <EyeOff className="w-4 h-4" />
                Guides Hidden
              </>
            )}
          </Button>
          <p className="text-xs text-muted-foreground mt-2">
            Shows margin areas and safe zones where signatures can be placed
          </p>
        </div>
      </div>

      {/* ===== FOOTER INFO ===== */}
      {uiState.isSignaturePlacementMode && (
        <div className="border-t border-border p-4 bg-muted/30 text-xs text-muted-foreground space-y-1">
          <div>
            <strong>Minimum size:</strong> 50×30 pixels
          </div>
          <div>
            <strong>Tip:</strong> Drag to create zones, press Esc to cancel
          </div>
        </div>
      )}
    </div>
  );
};
