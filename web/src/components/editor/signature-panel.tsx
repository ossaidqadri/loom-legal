import { useStore } from "@nanostores/react";
import type { Document } from "@shared-types";
import { MousePointer, RotateCcw, Users } from "lucide-react";
import { useRef, useState, useCallback } from "react";
import SignatureCanvas from "react-signature-canvas";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { $auth } from "@/state/auth";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

interface SignaturePanelProps {
  isOpen: boolean;
  onClose: () => void;
  onPlaceSignature: (
    dataUrl: string,
    signatureType: "signature" | "initial",
  ) => void;
  document: Document | null;
  signatureCount: number;
  isSignatureRequest?: boolean;
  signatureType?: "signature" | "initial";
  zoneEmail?: string;
  affectedZonesCount?: number;
  signatureContext?: {
    type: "signature" | "initial";
    email: string;
    zonesCount?: number;
    specificZoneId?: string;
    insertInline?: boolean;
    bulkSign?: boolean;
    pendingMarkIds?: string[];
    markId?: string;
  } | null;
}

export function SignaturePanel({
  isOpen,
  onClose,
  onPlaceSignature,
  document,
  signatureCount,
  isSignatureRequest = false,
  signatureType = "signature",
  zoneEmail,
  affectedZonesCount = 1,
  signatureContext,
}: SignaturePanelProps) {
  const sigCanvas = useRef<SignatureCanvas>(null);
  const [signActive, setSignActive] = useState(false);
  const { user } = useStore($auth);

  const clearSignature = useCallback(() => {
    if (sigCanvas.current) {
      sigCanvas.current.clear();
      setSignActive(false);
    }
  }, []);

  const placeSignature = useCallback(() => {
    if (sigCanvas.current && signActive) {
      const dataUrl = sigCanvas.current.toDataURL();
      onPlaceSignature(dataUrl, signatureType);
      clearSignature();
      onClose();
    }
  }, [signActive, signatureType, onPlaceSignature, onClose, clearSignature]);

  const canSign =
    document &&
    user &&
    (document.owner === user.id ||
      document.sharing?.sharedWith?.some(
        (s) =>
          s.status === "active" &&
          (s.userId === user.id || s.email === user.email),
      ));

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl bg-background">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MousePointer className="w-5 h-5" />
            {signatureType === "signature"
              ? "Sign with Signature"
              : "Sign with Initial"}
          </DialogTitle>
          <DialogDescription>
            {signatureType === "signature"
              ? "Draw your full signature below"
              : "Draw your initials below (typically 1-3 letters)"}
            {zoneEmail && (
              <span className="block mt-1 text-xs text-muted-foreground">
                Signing as: {zoneEmail}
              </span>
            )}
            {signatureContext?.bulkSign && signatureContext?.pendingMarkIds && (
              <span className="block mt-2 text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                ℹ️ This signature will be applied to all{" "}
                {signatureContext.pendingMarkIds.length} pending mark
                {signatureContext.pendingMarkIds.length !== 1 ? "s" : ""} for
                you
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Signature count badge */}
          {signatureCount > 0 && (
            <div className="flex items-center gap-2">
              <span
                className="text-white text-xs px-2 py-1 rounded-full"
                style={{ backgroundColor: "var(--lexa-primary)" }}
              >
                {signatureCount} signature{signatureCount > 1 ? "s" : ""} on
                document
              </span>
            </div>
          )}

          {canSign ? (
            <>
              {/* Signature canvas */}
              <div className="border-2 border-dashed border-gray-300 bg-gray-50 w-full h-[250px] relative overflow-hidden rounded-md">
                <SignatureCanvas
                  onEnd={useCallback(() => setSignActive(true), [])}
                  ref={sigCanvas}
                  canvasProps={{
                    className: "w-full h-full",
                    style: { touchAction: "none" },
                  }}
                  backgroundColor="rgb(249, 250, 251)"
                  penColor="#000000"
                />
                {!signActive && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <p className="text-gray-500 text-sm font-medium">
                      {signatureType === "signature"
                        ? "Draw your signature here"
                        : "Draw your initials here"}
                    </p>
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between pt-2">
                <Button
                  disabled={!signActive}
                  onClick={clearSignature}
                  variant="outline"
                  size="sm"
                  className="bg-slate-400/20 hover:bg-slate-400/30"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Clear
                </Button>
                <div className="flex gap-2">
                  <Button
                    onClick={onClose}
                    variant="outline"
                    className="bg-slate-400/20 hover:bg-slate-400/30"
                  >
                    Cancel
                  </Button>
                  <Button
                    disabled={!signActive}
                    onClick={placeSignature}
                    variant="default"
                    className="text-white"
                    style={{ backgroundColor: "var(--lexa-primary)" }}
                  >
                    Sign Mark
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-[250px] bg-gray-50 rounded-md">
              <Users className="w-12 h-12 text-gray-400 mb-3" />
              <p className="text-gray-600 font-medium">
                You don't have permission to sign this document
              </p>
              <p className="text-gray-500 text-sm mt-1">
                Only invited collaborators can add signatures
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
