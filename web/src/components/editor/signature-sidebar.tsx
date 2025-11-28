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
import { PenTool, X, Plus, Trash2, Edit2 } from "lucide-react";
import React, { useCallback, useMemo, useState } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
} from "@/components/ui/context-menu";
import { useCloudStore } from "@/hooks/use-cloudstore";
import { showToast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { editorUIState, editorActions } from "@/state/editor";
import { editorInstance } from "@/state/editor";
import { $auth } from "@/state/auth";
import type { Document } from "@/shared-types";
import { nanoid } from "nanoid";

interface SignatureSidebarProps {
  /** Full document object */
  document: Document;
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
  /** Whether the current user can add/manage marks (owner or editor) */
  canAddMarks?: boolean;
  /** Whether the document is locked (prevents management of marks) */
  isDocumentLocked?: boolean;
}

// Memoized pending mark item for performance
const PendingMarkItem = React.memo(
  ({ mark, onMarkClick }: { mark: any; onMarkClick: (id: string) => void }) => (
    <div
      className="p-3 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer"
      onClick={() => onMarkClick(mark.id)}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge
            variant={mark.type === "signature" ? "default" : "secondary"}
            className="text-xs"
          >
            {mark.type === "signature" ? "Signature" : "Initial"}
          </Badge>
          {mark.label && (
            <span className="text-xs font-medium text-gray-600">
              {mark.label}
            </span>
          )}
        </div>
        <span className="text-xs text-blue-600 font-medium">
          Click to sign →
        </span>
      </div>
    </div>
  ),
);
PendingMarkItem.displayName = "PendingMarkItem";

// Memoized document mark item for performance
const DocumentMarkItem = React.memo(
  ({
    mark,
    onDelete,
    onReassign,
    onChangeType,
    pendingSigners,
    canManageMarks = false,
  }: {
    mark: any;
    onDelete: (id: string) => void;
    onReassign: (id: string, email: string) => void;
    onChangeType: (id: string, type: "signature" | "initial") => void;
    pendingSigners: any[];
    canManageMarks?: boolean;
  }) => (
    <ContextMenu>
      <ContextMenuTrigger asChild disabled={!canManageMarks}>
        <div
          className={cn(
            "p-3 rounded-lg border border-border space-y-2 flex-shrink-0 transition-colors",
            canManageMarks
              ? "bg-muted/50 cursor-context-menu hover:bg-muted"
              : "bg-muted/30 cursor-default",
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Badge
                  variant={mark.type === "signature" ? "default" : "secondary"}
                  className="text-xs"
                >
                  {mark.type === "signature" ? "Signature" : "Initial"}
                </Badge>
                {mark.status === "signed" && (
                  <Badge
                    variant="outline"
                    className="text-white text-xs"
                    style={{ backgroundColor: "var(--lexa-primary)" }}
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
          </div>
        </div>
      </ContextMenuTrigger>
      {canManageMarks && (
        <ContextMenuContent>
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <Edit2 className="w-3 h-3 mr-2" />
              Type
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem
                onClick={() => onChangeType(mark.id, "signature")}
                className={mark.type === "signature" ? "bg-accent" : ""}
              >
                {mark.type === "signature" && "✓ "}Signature
              </ContextMenuItem>
              <ContextMenuItem
                onClick={() => onChangeType(mark.id, "initial")}
                className={mark.type === "initial" ? "bg-accent" : ""}
              >
                {mark.type === "initial" && "✓ "}Initial
              </ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuSub>
            <ContextMenuSubTrigger>Reassign</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem
                onClick={() => onReassign(mark.id, "unassigned")}
              >
                Unassigned
              </ContextMenuItem>
              {pendingSigners.length > 0 && (
                <>
                  <ContextMenuSeparator />
                  {pendingSigners.map((signer) => (
                    <ContextMenuItem
                      key={signer.id}
                      onClick={() => onReassign(mark.id, signer.email)}
                    >
                      {signer.email}
                    </ContextMenuItem>
                  ))}
                </>
              )}
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuItem
            onClick={() => onDelete(mark.id)}
            className="text-red-600"
          >
            <Trash2 className="w-3 h-3 mr-2" />
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      )}
    </ContextMenu>
  ),
);
DocumentMarkItem.displayName = "DocumentMarkItem";

export const SignatureSidebar: React.FC<SignatureSidebarProps> = ({
  document,
  signatureRequests,
  signatureMarks = [],
  canAddMarks = false,
  isDocumentLocked = false,
}) => {
  const uiState = useStore(editorUIState);
  const editor = useStore(editorInstance);
  const { user: currentUser } = useStore($auth);
  const { updateDocument } = useCloudStore();
  const [reassignMarkId, setReassignMarkId] = useState<string | null>(null);

  // State for the new "Invite New Signer" functionality
  const [isInviteMode, setIsInviteMode] = useState(false);
  const [newSignerEmail, setNewSignerEmail] = useState("");
  const [shouldCreateSignatureMark, setShouldCreateSignatureMark] =
    useState(true);

  // Filter to only pending signature requests
  const pendingSigners = useMemo(
    () => (signatureRequests || []).filter((req) => req.status === "pending"),
    [signatureRequests],
  );

  // Filter marks assigned to current user that are pending
  const myPendingMarks = useMemo(
    () =>
      signatureMarks.filter(
        (mark) =>
          mark.status === "pending" &&
          mark.assignedTo?.email === currentUser?.email,
      ),
    [signatureMarks, currentUser?.email],
  );

  // Current user can add marks if they have edit permissions
  const canInsertMarks = canAddMarks;

  /**
   * Handle signer selection
   * Updates the email to assign marks to
   */
  const handleSelectSigner = useCallback((email: string) => {
    if (email === "__invite_new__") {
      // Switch to invite mode
      setIsInviteMode(true);
      setNewSignerEmail("");
    } else {
      editorActions.setSelectedSignerEmail(
        email === "unassigned" ? "unassigned" : email,
      );
    }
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
  const handleDeleteMark = useCallback(
    (markId: string) => {
      if (!editor || editor.isDestroyed) return;
      editor.commands.removeSignatureMark(markId);
    },
    [editor],
  );

  /**
   * Reassign a signature mark to a different signer
   */
  const handleReassignMark = useCallback(
    (markId: string, newEmail: string) => {
      if (!editor || editor.isDestroyed) return;
      editor.commands.updateSignatureMark(markId, {
        // @ts-ignore
        assignedTo: { email: newEmail },
      });
      setReassignMarkId(null);
    },
    [editor],
  );

  // Helper function to validate email
  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Helper function to invite new signer
  const handleInviteNewSigner = async () => {
    if (!isValidEmail(newSignerEmail)) {
      alert("Please enter a valid email address");
      return;
    }

    if (!document) {
      alert("Document not available. Please try again.");
      return;
    }

    try {
      // Create the new shared user entry
      const newSharedUser = {
        email: newSignerEmail,
        userId: `temp-${Date.now()}`, // Temporary ID - will be updated when user accepts
        displayName: null, // Will be updated when user accepts
        access: "signer" as const,
        status: "pending" as const,
        invitedAt: new Date().toISOString(),
      };

      const currentSharedWith = document.sharing?.sharedWith || [];

      // Check if user is already shared with
      const existingUser = currentSharedWith.find(
        (u) => u.email === newSignerEmail,
      );
      if (existingUser) {
        if (existingUser.access === "signer") {
          alert(`User ${newSignerEmail} is already a signer.`);
          return;
        } else {
          const confirmChange = confirm(
            `User ${newSignerEmail} already has ${existingUser.access} access. Change to signer?`,
          );
          if (!confirmChange) return;
        }
      }

      // Prepare the updated sharing settings
      const updatedSharedWith = existingUser
        ? currentSharedWith.map((u) =>
            u.email === newSignerEmail
              ? { ...u, access: "signer", status: "active" as const }
              : u,
          )
        : [...currentSharedWith, newSharedUser];

      // Update document with new sharing settings
      const success = await updateDocument(document._id, {
        ...document,
        sharing: {
          ...document.sharing,
          isShared: updatedSharedWith.length > 1,
          sharedWith: updatedSharedWith,
        },
        // Also update signature requests if needed
        signatureRequests: [
          ...(document.signatureRequests || []),
          ...(existingUser
            ? []
            : [
                {
                  id: `${newSignerEmail}-${Date.now()}`,
                  email: newSignerEmail,
                  requestedBy: currentUser?.id || "unknown",
                  status: "pending" as const,
                  requestedAt: new Date().toISOString(),
                },
              ]),
        ],
      });

      if (success) {
        // Just update the selected signer to the new email (don't auto-create mark)
        editorActions.setSelectedSignerEmail(newSignerEmail);

        // Reset state
        setIsInviteMode(false);
        setNewSignerEmail("");
        setShouldCreateSignatureMark(true); // Reset to default for next time

        // Show success notification using sonner
        showToast.success(`Signer ${newSignerEmail} has been invited!`);
      } else {
        showToast.error("Failed to invite signer. Please try again.");
      }
    } catch (error) {
      console.error("Failed to invite signer:", error);
      alert("Failed to invite signer. Please try again.");
    }
  };

  /**
   * Change mark type between signature and initial
   */
  const handleChangeMarkType = useCallback(
    (markId: string, newType: "signature" | "initial") => {
      if (!editor || editor.isDestroyed) return;
      editor.commands.updateSignatureMark(markId, {
        // @ts-ignore
        type: newType,
      });
    },
    [editor],
  );

  /**
   * Click on a mark to sign it
   */
  const handleMarkClick = useCallback((markId: string) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("signature-mark-click", {
          detail: { markId },
        }),
      );
    }
  }, []);

  return (
    <>
      {/* Mobile Backdrop */}
      {uiState.isSignatureSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => editorActions.setSignatureSidebarOpen(false)}
        />
      )}

      <div
        className={cn(
          "fixed top-0 h-full w-80 bg-background border-l border-border shadow-lg transition-all duration-300 ease-in-out z-50 flex flex-col",
          uiState.isSignatureSidebarOpen
            ? "right-0 translate-x-0"
            : "right-[-320px]",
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
        <div className="flex-1 overflow-hidden flex flex-col p-4 gap-4">
          {/* Top sections - scrollable but not taking flex space */}
          <div className="space-y-5">
            {/* SIGNER SECTION - Show if user has pending marks */}
            {myPendingMarks.length > 0 && (
              <div className="space-y-3 pb-4 border-b border-border">
                <h4 className="text-xs font-semibold text-muted-foreground">
                  Your Pending Signatures ({myPendingMarks.length})
                </h4>
                <div className="space-y-2">
                  {myPendingMarks.map((mark) => (
                    <PendingMarkItem
                      key={mark.id}
                      mark={mark}
                      onMarkClick={handleMarkClick}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* OWNER/EDITOR SECTION - Show if user can add marks */}
            {canInsertMarks && (
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-muted-foreground">
                  Insert Signature Mark
                </h4>

                {/* Signer Selection */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-2">
                    Assign to
                  </label>

                  {/* Display email input if in invite mode, otherwise show select */}
                  {isInviteMode ? (
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <Input
                          type="email"
                          placeholder="email@example.com"
                          value={newSignerEmail}
                          onChange={(e) => setNewSignerEmail(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleInviteNewSigner();
                            } else if (e.key === "Escape") {
                              setIsInviteMode(false);
                              setNewSignerEmail("");
                            }
                          }}
                          autoFocus
                        />
                        <Button
                          variant="default"
                          size="sm"
                          onClick={handleInviteNewSigner}
                          disabled={!isValidEmail(newSignerEmail)}
                        >
                          Invite
                        </Button>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <label className="flex items-center cursor-pointer">
                          <Checkbox
                            checked={shouldCreateSignatureMark}
                            onCheckedChange={(checked) =>
                              setShouldCreateSignatureMark(!!checked)
                            }
                          />
                          <span className="ml-2 text-muted-foreground">
                            Create signature mark for this signer
                          </span>
                        </label>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setIsInviteMode(false);
                            setNewSignerEmail("");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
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
                                <div className="flex flex-col">
                                  <span className="text-sm font-medium">
                                    {signer.displayName || signer.email}
                                  </span>
                                  {signer.displayName && (
                                    <span className="text-xs text-muted-foreground">
                                      {signer.email}
                                    </span>
                                  )}
                                </div>
                              </SelectItem>
                            ))}

                          {/* Invite new signer option */}
                          <SelectItem value="__invite_new__">
                            <div className="flex items-center text-primary">
                              <Plus className="w-4 h-4 mr-2" />
                              <span>Invite New Signer</span>
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>

                      {/* Invite button for easier access */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setIsInviteMode(true);
                          setNewSignerEmail("");
                        }}
                        title="Invite new signer"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  )}

                  {pendingSigners.length === 0 && !isInviteMode && (
                    <div className="mt-2 p-3 rounded-lg bg-muted/50 border border-dashed border-muted-foreground/30">
                      <p className="text-xs text-muted-foreground">
                        Share document with signers or invite a new signer to
                        insert marks
                      </p>
                    </div>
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
                      className={cn(
                        "flex-1 h-8 text-xs",
                        uiState.selectedSignatureType === "signature"
                          ? "text-white"
                          : "bg-slate-400/20 hover:bg-slate-400/30",
                      )}
                      style={
                        uiState.selectedSignatureType === "signature"
                          ? { backgroundColor: "var(--lexa-primary)" }
                          : {}
                      }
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
                      className={cn(
                        "flex-1 h-8 text-xs",
                        uiState.selectedSignatureType === "initial"
                          ? "text-white"
                          : "bg-slate-400/20 hover:bg-slate-400/30",
                      )}
                      style={
                        uiState.selectedSignatureType === "initial"
                          ? { backgroundColor: "var(--lexa-primary)" }
                          : {}
                      }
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
          </div>

          {/* Marks List - Takes up remaining space */}
          <div className="border-t border-border pt-4 flex flex-col min-h-0 flex-1">
            {signatureMarks.length > 0 ? (
              <>
                <h4 className="text-xs font-semibold text-muted-foreground mb-3 flex-shrink-0">
                  Marks in Document ({signatureMarks.length})
                </h4>
                <div className="space-y-2 overflow-y-auto flex-1">
                  {signatureMarks.map((mark) => (
                    <DocumentMarkItem
                      key={mark.id}
                      mark={mark}
                      onDelete={handleDeleteMark}
                      onReassign={handleReassignMark}
                      onChangeType={handleChangeMarkType}
                      pendingSigners={pendingSigners}
                      canManageMarks={canAddMarks && !isDocumentLocked}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center mx-auto">
                    <PenTool className="w-5 h-5 text-muted-foreground/50" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      No marks yet
                    </p>
                    <p className="text-xs text-muted-foreground/70 mt-1">
                      Insert marks above to get started
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
