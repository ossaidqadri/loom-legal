import { useStore } from "@nanostores/react";
import type { Document } from "@shared-types";
import { Check, Copy, Link, Loader2, Mail, Users, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCloudStore } from "@/hooks/use-cloudstore";
import cloudStore from "@/lib/cloudstore";
import { $auth } from "@/state/auth";

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  document: Document;
}

interface SharedUser {
  email: string;
  userId?: string;
  displayName?: string | null;
  access: "viewer" | "editor" | "signer" | "owner";
  status: "active" | "pending";
  invitedAt: Date | string;
}

export function ShareDialog({
  open,
  onOpenChange,
  document,
}: ShareDialogProps) {
  const [email, setEmail] = useState("");
  const [permission, setPermission] = useState<"viewer" | "editor" | "signer">(
    "viewer",
  );
  const [linkCopied, setLinkCopied] = useState(false);
  const [sharedUsers, setSharedUsers] = useState<SharedUser[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const { updateDocument } = useCloudStore();
  const { user } = useStore($auth);

  // Security check: only owner can share
  const isOwner = user && document.owner === user.id;

  // Close dialog if user is not owner
  useEffect(() => {
    if (open && !isOwner) {
      alert("Only the document owner can share this document");
      onOpenChange(false);
    }
  }, [open, isOwner, onOpenChange]);

  const shareableLink = `${window.location.origin}/document/${document._id}`;

  useEffect(() => {
    if (document?.sharing?.sharedWith) {
      setSharedUsers(
        document.sharing.sharedWith.map((item) => ({
          email: item.email,
          userId: item.userId,
          displayName: item.displayName,
          access: item.access,
          status: item.status,
          invitedAt: item.invitedAt,
        })),
      );
    }
  }, [document]);

  const lookupUserByEmail = useCallback(
    async (emailAddress: string): Promise<SharedUser> => {
      try {
        const usersCollection = cloudStore.collection("users");
        const query = cloudStore.query
          .where("email", "EQUAL", emailAddress)
          .limit(1);

        const result = await usersCollection.get(query);
        const foundUser = result?.collection?.[0];

        if (foundUser) {
          return {
            email: emailAddress,
            userId: foundUser.id,
            displayName:
              foundUser.displayName || foundUser.name || emailAddress,
            access: permission,
            status: "active",
            invitedAt: new Date().toISOString(),
          };
        }
      } catch (error) {
        console.error("User lookup failed:", error);
      }

      // No email service yet, so set everyone to 'active' immediately
      return {
        email: emailAddress,
        access: permission,
        status: "active",
        invitedAt: new Date().toISOString(),
      };
    },
    [permission],
  );

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareableLink);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy link:", error);
    }
  };

  const addPerson = useCallback(async () => {
    const emailAddress = email.trim();
    if (!emailAddress) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailAddress)) {
      alert("Please enter a valid email address");
      return;
    }

    const alreadyShared = sharedUsers.find((u) => u.email === emailAddress);
    if (alreadyShared) {
      if (alreadyShared.access === permission) {
        alert("This email already has this permission");
        return;
      }

      const confirmUpdate = confirm(
        `This email already has ${alreadyShared.access} access. Do you want to change it to ${permission} access?`,
      );

      if (confirmUpdate) {
        setSharedUsers((prev) =>
          prev.map((u) =>
            u.email === emailAddress ? { ...u, access: permission } : u,
          ),
        );
        setEmail("");
      }
      return;
    }

    const newUser = await lookupUserByEmail(emailAddress);
    setSharedUsers((prev) => [...prev, newUser]);
    setEmail("");
  }, [email, permission, sharedUsers, lookupUserByEmail]);

  const removePerson = useCallback((emailAddress: string) => {
    setSharedUsers((prev) => prev.filter((u) => u.email !== emailAddress));
  }, []);

  const changeAccess = useCallback(
    (emailAddress: string, newAccess: "viewer" | "editor" | "signer") => {
      setSharedUsers((prev) =>
        prev.map((u) =>
          u.email === emailAddress ? { ...u, access: newAccess } : u,
        ),
      );
    },
    [],
  );

  const handleSave = useCallback(async () => {
    if (!document?._id || !user) return;

    // Final security check before saving
    if (!isOwner) {
      alert("Only the document owner can modify sharing settings");
      return;
    }

    setIsSaving(true);
    try {
      // Ensure owner is always in sharedWith array
      const ownerEntry = {
        userId: user.id,
        email: user.email || "",
        displayName: user.displayName || user.email || null,
        access: "owner" as const,
        status: "active" as const,
        invitedAt: document.createdAt.toString(),
      };

      // Filter out any existing owner entry and add the fresh one
      const sharedWithOwner = [
        ownerEntry,
        ...sharedUsers.filter((u) => u.email !== user.email),
      ];

      // Create signature requests for active users with 'signer' access
      const signatureRequests = sharedUsers
        .filter((u) => u.access === "signer" && u.status === "active")
        .map((u) => ({
          id: `${u.email}-${Date.now()}`,
          email: u.email,
          userId: u.userId,
          requestedBy: user.id,
          status: "pending" as const,
          requestedAt: new Date().toISOString(),
        }));

      const success = await updateDocument(document._id, {
        sharing: {
          isShared: sharedWithOwner.length > 1, // More than just owner
          sharedWith: sharedWithOwner,
        },
        signatureRequests:
          signatureRequests.length > 0 ? signatureRequests : [],
      });

      if (success) {
        onOpenChange(false);
      } else {
        alert("Failed to update sharing settings");
      }
    } catch (error) {
      console.error("Failed to save sharing settings:", error);
      alert("Failed to update sharing settings");
    } finally {
      setIsSaving(false);
    }
  }, [document, sharedUsers, updateDocument, onOpenChange, user, isOwner]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-background">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Share "{document.title}"
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Add people */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                placeholder="Add people by email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addPerson()}
                className="flex-1"
              />
              <Select
                value={permission}
                onValueChange={(value: "viewer" | "editor" | "signer") =>
                  setPermission(value)
                }
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="viewer">View</SelectItem>
                  <SelectItem value="editor">Edit</SelectItem>
                  <SelectItem value="signer">Sign</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={addPerson} disabled={!email.trim()}>
                <Mail className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Current collaborators */}
          <div className="space-y-2">
            {/* Owner */}
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                  You
                </div>
                <div>
                  <div className="text-sm font-medium">You</div>
                  <div className="text-xs text-muted-foreground">Owner</div>
                </div>
              </div>
              <Badge variant="secondary">Owner</Badge>
            </div>

            {/* Shared users (exclude owner) */}
            {sharedUsers
              .filter((u) => u.access !== "owner" && u.email !== user?.email)
              .map((sharedUser) => (
              <div
                key={sharedUser.email}
                className="flex items-center justify-between py-2 border-t"
              >
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
                    {(sharedUser.displayName || sharedUser.email)
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">
                      {sharedUser.displayName || sharedUser.email}
                    </div>
                    {sharedUser.displayName && (
                      <div className="text-xs text-muted-foreground truncate">
                        {sharedUser.email}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={sharedUser.access}
                    onValueChange={(value: "viewer" | "editor" | "signer") =>
                      changeAccess(sharedUser.email, value)
                    }
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="viewer">View</SelectItem>
                      <SelectItem value="editor">Edit</SelectItem>
                      <SelectItem value="signer">Sign</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => removePerson(sharedUser.email)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Share link */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Link className="h-4 w-4" />
              Get link
            </div>
            <div className="flex gap-2">
              <Input
                value={shareableLink}
                readOnly
                className="flex-1 text-xs"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={copyLink}
                className="shrink-0"
              >
                {linkCopied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Anyone with the link can view this document
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Done"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
