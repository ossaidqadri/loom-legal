import { useState, useRef } from "react";
import SignatureCanvas from "react-signature-canvas";
import { Button } from "../ui/button";
import { RotateCcw, MousePointer, X, Download, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Document } from '@shared-types';
import { useStore } from "@nanostores/react";
import { $auth } from "@/state/auth";

interface SignaturePanelProps {
  isOpen: boolean;
  onClose: () => void;
  onPlaceSignature: (dataUrl: string) => void;
  document: Document | null;
  signatureCount: number;
  isSignatureRequest?: boolean;
}

export function SignaturePanel({
  isOpen,
  onClose,
  onPlaceSignature,
  document,
  signatureCount,
  isSignatureRequest = false
}: SignaturePanelProps) {
  const sigCanvas = useRef<SignatureCanvas>(null);
  const [signActive, setSignActive] = useState(false);
  const { user } = useStore($auth);

  const clearSignature = () => {
    if (sigCanvas.current) {
      sigCanvas.current.clear();
      setSignActive(false);
    }
  };

  const placeSignature = () => {
    if (sigCanvas.current && signActive) {
      const dataUrl = sigCanvas.current.toDataURL();
      onPlaceSignature(dataUrl);
      clearSignature();
    }
  };

  if (!isOpen) return null;

  const canSign = document && user && (
    document.owner === user.id ||
    document.sharing?.sharedWith?.some(s => s.userId === user.email || s.userId === user.id)
  );

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[100] bg-background border-t shadow-lg transition-transform duration-300">
      <div className="max-w-5xl mx-auto">
        <div className="p-2 px-4 flex justify-between w-full items-center border-b">
          <div className="flex items-center gap-2">
            <MousePointer className="w-4 h-4" />
            <div className="flex flex-col">
              <p className="font-medium">
                {isSignatureRequest ? 'Signature Required' : 'Sign Document'}
              </p>
              {isSignatureRequest && (
                <p className="text-xs text-muted-foreground">
                  You've been requested to sign this document
                </p>
              )}
            </div>
            {signatureCount > 0 && (
              <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                {signatureCount} signature{signatureCount > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <div className="flex items-center gap-x-2">
            {canSign && (
              <>
                <Button
                  disabled={!signActive}
                  onClick={placeSignature}
                  size="sm"
                  variant="default"
                >
                  Place Signature
                </Button>
                <Button
                  disabled={!signActive}
                  onClick={clearSignature}
                  size="icon"
                  variant="secondary"
                  title="Clear signature"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </>
            )}
            <Button
              onClick={onClose}
              size="icon"
              variant="ghost"
              title="Close signature panel"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="h-[40vh] relative">
          {canSign ? (
            <div className="border-2 border-dashed border-gray-300 bg-gray-50 w-full h-full relative overflow-hidden">
              <SignatureCanvas
                onEnd={() => setSignActive(true)}
                onBegin={() => console.log('Started drawing signature')}
                ref={sigCanvas}
                canvasProps={{
                  className: "w-full h-full",
                  style: { touchAction: 'none' }
                }}
                backgroundColor="rgb(249, 250, 251)"
                penColor="#000000"
              />
              {!signActive && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <p className="text-gray-500 text-sm">Draw your signature here</p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full bg-gray-50">
              <div className="text-center">
                <Users className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                <p className="text-gray-600 font-medium">You don't have permission to sign this document</p>
                <p className="text-gray-500 text-sm mt-1">Only collaborators can add signatures</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
