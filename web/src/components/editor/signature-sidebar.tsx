/**
 * SignatureSidebar Component
 * Provides a dedicated sidebar for managing signature marks inserted inline with text.
 * Follows the same design pattern as CommentsSidebar and EditorAIChatPanel for consistency.
 *
 * Features:
 * - Insert signature marks at cursor position
 * - Select target signer from pending signature requests
 * - Choose signature type (signature or initial)
 * - View and manage all signature marks in the document
 * - Responsive 320px fixed sidebar with smooth transitions
 *
 * State Management:
 * - Uses nanostores (editorUIState) for managing:
 *   - isSignatureSidebarOpen: sidebar visibility
 *   - selectedSignerEmail: who the signature mark is for
 *   - selectedSignatureType: signature vs initial
 */

import { useStore } from "@nanostores/react";
import { PenTool, X, Plus, Trash2 } from "lucide-react";
import { useCallback, useMemo } from "react";
import type React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { editorUIState, editorActions } from "@/state/editor";
import { editorInstance } from "@/state/editor";
import { $auth } from "@/state/auth";
import type { Document } from "@/shared-types";
import { nanoid } from "nanoid";

interface SignatureSidebarProps {
  /** Signature requests from the document */
  signatureRequests: Document["signatureRequests"];
  /** Signature marks in the document */
  signatureMarks?: Array<{
    id: string;
    type: "signature" | "initial";
    label?: string;
    assignedTo: { email: string; name?: string };
    status: "pending" | "signed";
    signature?: {
      id: string;
      dataUrl: string;
      signedBy: { userId: string; email: string; name: string };
      signedAt: string;
    };
  }>;
}

export const SignatureSidebar: React.FC<SignatureSidebarProps> = ({
  signatureRequests,
  signatureMarks = [],
}) => {
  const uiState = useStore(editorUIState);
  const editor = useStore(editorInstance);
  const { user: currentUser } = useStore($auth);

  // Filter to only pending signature requests
  const pendingSigners = useMemo(
    () => (signatureRequests || []).filter((req) => req.status === "pending"),
    [signatureRequests]
  );

  // Filter marks assigned to current user that are pending
  const myPendingMarks = useMemo(
    () =>
      signatureMarks.filter(
        (mark) =>
          mark.status === "pending" &&
          (mark.assignedTo?.email === currentUser?.email ||
            mark.assignedTo?.email === "unassigned")
      ),
    [signatureMarks, currentUser?.email]
  );

  // Check if current user is the document owner
  const isOwner = !pendingSigners.length; // Simple check - if no pending signers, user is owner

  /**
   * Handle signer selection
   * Updates the email to assign marks to
   */
  const handleSelectSigner = useCallback((email: string) => {
    editorActions.setSelectedSignerEmail(
      email === "unassigned" ? "unassigned" : email
    );
  }, []);

  /**
   * Handle signature type selection
   * Switches between "signature" and "initial" types
   */
  const handleSelectType = useCallback((type: "signature" | "initial") => {
    editorActions.setSelectedSignatureType(type);
  }, []);

  /**
   * Insert a signature mark at the current cursor position
   */
  const handleInsertMark = useCallback(() => {
    if (!editor || editor.isDestroyed) return;

    const markId = nanoid();
    const mark = {
      id: markId,
      type: uiState.selectedSignatureType,
      assignedTo: {
        email: uiState.selectedSignerEmail || "unassigned",
      },
      status: "pending" as const,
    };

    editor.commands.insertSignatureMark(mark);
  }, [editor, uiState.selectedSignatureType, uiState.selectedSignerEmail]);

  /**
   * Delete a signature mark by ID
   */
  const handleDeleteMark = useCallback((markId: string) => {
    if (!editor || editor.isDestroyed) return;
    editor.commands.removeSignatureMark(markId);
  }, [editor]);

  /**
   * Click on a mark to sign it
   */
  const handleMarkClick = useCallback((markId: string) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("signature-mark-click", {
          detail: { markId },
        })
      );
    }
  }, []);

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
              {signatureMarks.length} marks
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editorActions.setSignatureSidebarOpen(false)}
          className="h-8 w-8 p-0"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* ===== CONTENT ===== */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* SIGNER SECTION - Show if user has pending marks */}
        {myPendingMarks.length > 0 && (
          <div className="space-y-3 pb-4 border-b border-border">
            <h4 className="text-xs font-semibold text-muted-foreground">
              Your Pending Signatures ({myPendingMarks.length})
            </h4>
            <div className="space-y-2">
              {myPendingMarks.map((mark) => (
                <div
                  key={mark.id}
                  className="p-3 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer"
                  onClick={() => handleMarkClick(mark.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {mark.type === "signature" ? "Signature" : "Initial"}
                      </Badge>
                      {mark.label && (
                        <span className="text-xs font-medium">{mark.label}</span>
                      )}
                    </div>
                    <span className="text-xs text-blue-600 font-medium">
                      Click to sign →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* OWNER SECTION - Show if user is owner */}
        {pendingSigners.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-muted-foreground">
              Insert Signature Mark
            </h4>

          {/* Signer Selection */}
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-2">
              Assign to
            </label>
            <Select
              value={uiState.selectedSignerEmail || ""}
              onValueChange={handleSelectSigner}
            >
              <SelectTrigger className="w-full h-9 text-sm">
                <SelectValue placeholder="Select signer..." />
              </SelectTrigger>
              <SelectContent>
                {/* Unassigned option */}
                <SelectItem value="unassigned">
                  <span className="text-sm">Unassigned</span>
                </SelectItem>

                {/* Pending signers */}
                {pendingSigners.length > 0 &&
                  pendingSigners.map((signer) => (
                    <SelectItem key={signer.id} value={signer.email}>
                      <span className="text-sm">{signer.email}</span>
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            {pendingSigners.length === 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                No pending signers
              </p>
            )}
          </div>

          {/* Signature Type Selection */}
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-2">
              Type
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
                className="flex-1 h-8 text-xs"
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
                className="flex-1 h-8 text-xs"
              >
                Initial
              </Button>
            </div>
          </div>

            {/* Insert Button */}
            <Button
              onClick={handleInsertMark}
              className="w-full h-9 text-sm gap-2"
            >
              <Plus className="w-4 h-4" />
              Insert at Cursor
            </Button>
          </div>
        )}

        {/* Marks List - Show all marks for owners */}
        {signatureMarks.length > 0 && (
          <div className="border-t border-border pt-4">
            <h4 className="text-xs font-semibold text-muted-foreground mb-3">
              Marks in Document ({signatureMarks.length})
            </h4>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {signatureMarks.map((mark) => (
                <div
                  key={mark.id}
                  className="p-3 rounded-lg border border-border bg-muted/50 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge
                          variant={
                            mark.type === "signature" ? "default" : "outline"
                          }
                          className="text-xs"
                        >
                          {mark.type === "signature" ? "S" : "I"}
                        </Badge>
                        {mark.status === "signed" && (
                          <Badge
                            variant="outline"
                            className="bg-green-50 text-green-700 text-xs"
                          >
                            Signed
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {mark.assignedTo?.email === "unassigned"
                          ? "Unassigned"
                          : mark.assignedTo?.email}
                      </p>
                      {mark.signature?.signedBy && (
                        <p className="text-xs text-muted-foreground">
                          Signed by {mark.signature.signedBy.name}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteMark(mark.id)}
                      className="h-7 w-7 p-0 flex-shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
