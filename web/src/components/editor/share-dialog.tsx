"use client";

import { useStore } from "@nanostores/react";
import type { Document } from "@shared-types";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  HelpCircle,
  Link2,
  Loader2,
  Lock,
  Mail,
  Settings,
  X,
  XCircle,
  XIcon,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { editorActions } from "@/state/editor";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useCloudStore } from "@/hooks/use-cloudstore";
import cloudStore from "@/lib/cloudstore";
import { $auth, getAuthHeader } from "@/state/auth";
import { BASE_URLS } from "@/lib/endpoints";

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

interface UserSearchResult {
  id: string;
  email: string;
  displayName?: string | null;
  name?: string;
}

type ViewState = "main" | "send-invitation" | "settings";
type GeneralAccess = "restricted" | "anyone-with-link";

export function ShareDialog({
  open,
  onOpenChange,
  document,
}: ShareDialogProps) {
  const [viewState, setViewState] = useState<ViewState>("main");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<UserSearchResult[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserSearchResult | null>(
    null,
  );
  const [permission, setPermission] = useState<"viewer" | "editor" | "signer">(
    "editor",
  );
  const [notifyPeople, setNotifyPeople] = useState(true);
  const [invitationMessage, setInvitationMessage] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);
  const [sharedUsers, setSharedUsers] = useState<SharedUser[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [generalAccess, setGeneralAccess] =
    useState<GeneralAccess>("restricted");
  const [showPeopleWithAccess, setShowPeopleWithAccess] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedZonesToAssign, setSelectedZonesToAssign] = useState<string[]>(
    [],
  );
  const [zoneAssignments, setZoneAssignments] = useState<
    Record<string, string[]>
  >({});

  // Settings state
  const [allowEditorsShare, setAllowEditorsShare] = useState(true);
  const [editorsCanDownload, setEditorsCanDownload] = useState(true);
  const [viewersCanDownload, setViewersCanDownload] = useState(true);

  const { updateDocument } = useCloudStore();
  const { user } = useStore($auth);

  // Get unassigned signature zones
  const unassignedZones =
    document?.signatureZones?.filter(
      (z) => z.assignedTo.email === "unassigned",
    ) || [];
  const unassignedZonesCount = unassignedZones.length;

  const isOwner = user && document.owner === user.id;
  const shareableLink = `${window.location.origin}/document/${document._id}?title=${btoa(document.title)}`;

  // Security check
  useEffect(() => {
    if (open && !isOwner) {
      alert("Only the document owner can share this document");
      onOpenChange(false);
    }
  }, [open, isOwner, onOpenChange]);

  // Load existing shared users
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

  // Auto-select unassigned zones when permission changes to "signer" in send-invitation view
  useEffect(() => {
    if (
      viewState === "send-invitation" &&
      permission === "signer" &&
      unassignedZones.length > 0
    ) {
      // Only pre-select if no zones are currently selected
      if (selectedZonesToAssign.length === 0) {
        setSelectedZonesToAssign(unassignedZones.map((z) => z.id));
      }
    }
  }, [permission, viewState, unassignedZones, selectedZonesToAssign.length]);

  // Search users - improved to include already shared users
  const searchUsers = useCallback(
    async (query: string) => {
      if (!query.trim() || query.length < 2) {
        setSearchResults([]);
        setSearchError(null);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      setSearchError(null);

      try {
        const searchLower = query.toLowerCase();
        const results: UserSearchResult[] = [];

        // First, search in already shared users (local state)
        const localMatches = sharedUsers
          .filter(
            (u) =>
              u.email.toLowerCase().includes(searchLower) ||
              u.displayName?.toLowerCase().includes(searchLower),
          )
          .map((u) => ({
            id: u.userId || u.email,
            email: u.email,
            displayName: u.displayName,
          }));

        results.push(...localMatches);

        // Then search via API endpoint with auth header
        try {
          const authHeader = getAuthHeader();
          if (!authHeader) {
            console.warn("ShareDialog: No auth token available for user search");
            // If no auth token, use CloudStore fallback only
            setSearchResults([]);
            if (cloudStore) {
              const usersCollection = cloudStore.collection("users");
              const emailQuery = cloudStore.query
                .where("email", "CONTAINS", searchLower)
                .limit(10);
              const result = await usersCollection.get(emailQuery);

              const dbUsers: UserSearchResult[] = (result?.collection || []).map(
                (u: any) => ({
                  id: u._id || u._id,
                  email: u.email,
                  displayName: u.displayName || u.name,
                }),
              );

              const uniqueEmails = new Set(
                results.map((r) => r.email.toLowerCase()),
              );
              const newUsers = dbUsers.filter(
                (u) => !uniqueEmails.has(u.email.toLowerCase()),
              );

              results.push(...newUsers);
              setSearchResults(results.slice(0, 5));
            }
            return;
          }

          const response = await fetch(
            `${BASE_URLS.AUTH}/api/v1/users/search?q=${encodeURIComponent(query)}`,
            {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Authorization: authHeader,
              },
            },
          );

          if (response.ok) {
            const data = await response.json();
            const apiUsers: UserSearchResult[] = (data?.users || []).map(
              (u: any) => ({
                id: u.id || u._id,
                email: u.email,
                displayName: u.displayName || u.name,
              }),
            );

            // Merge and deduplicate by email
            const uniqueEmails = new Set(
              results.map((r) => r.email.toLowerCase()),
            );
            const newUsers = apiUsers.filter(
              (u) => !uniqueEmails.has(u.email.toLowerCase()),
            );

            results.push(...newUsers);
            setSearchError(null);
          } else {
            console.error("API user search failed:", response.status, response.statusText);
            setSearchError(
              response.status === 401
                ? "Authentication expired. Please refresh the page."
                : response.status === 404
                ? "User search not available"
                : `Search failed: ${response.statusText}`
            );
            // Fall back to CloudStore if API fails with error
            if (cloudStore) {
              const usersCollection = cloudStore.collection("users");
              const emailQuery = cloudStore.query
                .where("email", "CONTAINS", searchLower)
                .limit(10);
              const result = await usersCollection.get(emailQuery);

              const dbUsers: UserSearchResult[] = (result?.collection || []).map(
                (u: any) => ({
                  id: u._id || u._id,
                  email: u.email,
                  displayName: u.displayName || u.name,
                }),
              );

              const uniqueEmails = new Set(
                results.map((r) => r.email.toLowerCase()),
              );
              const newUsers = dbUsers.filter(
                (u) => !uniqueEmails.has(u.email.toLowerCase()),
              );

              results.push(...newUsers);
              setSearchError(null); // Clear error if fallback succeeds
            }
          }
        } catch (apiError) {
          console.error("API user search failed:", apiError);
          setSearchError("Network error. Please check your connection.");
          // Fall back to CloudStore if network fails
          if (cloudStore) {
            try {
              const usersCollection = cloudStore.collection("users");
              const emailQuery = cloudStore.query
                .where("email", "CONTAINS", searchLower)
                .limit(10);
              const result = await usersCollection.get(emailQuery);

              const dbUsers: UserSearchResult[] = (result?.collection || []).map(
                (u: any) => ({
                  id: u._id || u._id,
                  email: u.email,
                  displayName: u.displayName || u.name,
                }),
              );

              const uniqueEmails = new Set(
                results.map((r) => r.email.toLowerCase()),
              );
              const newUsers = dbUsers.filter(
                (u) => !uniqueEmails.has(u.email.toLowerCase()),
              );

              results.push(...newUsers);
              setSearchError(null); // Clear error if fallback succeeds
            } catch (cloudStoreError) {
              console.error("CloudStore fallback failed:", cloudStoreError);
            }
          }
        }

        setSearchResults(results.slice(0, 5)); // Limit to 5 total results
      } catch (error) {
        console.error("User search failed:", error);
        setSearchError("Search failed. Please try again.");
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    },
    [sharedUsers],
  );

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      searchUsers(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, searchUsers]);

  const selectUser = (user: UserSearchResult) => {
    setSelectedUser(user);
    setSearchQuery("");
    setSearchResults([]);
    setSearchOpen(false);
    // Pre-select all unassigned zones when inviting a signer
    if (permission === "signer" && unassignedZones.length > 0) {
      setSelectedZonesToAssign(unassignedZones.map((z) => z.id));
    }
    setViewState("send-invitation");
  };

  // Handle Enter key to add user by email
  const handleSearchKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const emailInput = searchQuery.trim();

        // Email validation regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailInput) return;

        // If there are search results, select the first one
        if (searchResults.length > 0) {
          selectUser(searchResults[0]);
          return;
        }

        // If it's a valid email, create a manual entry
        if (emailRegex.test(emailInput)) {
          const manualUser: UserSearchResult = {
            id: `manual-${Date.now()}`,
            email: emailInput,
            displayName: null,
          };
          selectUser(manualUser);
        } else {
          alert("Please enter a valid email address");
        }
      }
    },
    [searchQuery, searchResults, selectUser],
  );

  const sendInvitation = useCallback(async () => {
    if (!selectedUser) return;

    const alreadyShared = sharedUsers.find(
      (u) => u.email === selectedUser.email,
    );

    if (alreadyShared) {
      if (alreadyShared.access === permission) {
        alert("This person already has this permission");
        return;
      }

      const confirmUpdate = confirm(
        `This person already has ${alreadyShared.access} access. Change to ${permission}?`,
      );

      if (confirmUpdate) {
        setSharedUsers((prev) =>
          prev.map((u) =>
            u.email === selectedUser.email ? { ...u, access: permission } : u,
          ),
        );
      }
    } else {
      const newUser: SharedUser = {
        email: selectedUser.email,
        userId: selectedUser.id,
        displayName: selectedUser.displayName,
        access: permission,
        status: "active",
        invitedAt: new Date().toISOString(),
      };

      setSharedUsers((prev) => [...prev, newUser]);
    }

    // Store zone assignments for signers
    if (permission === "signer" && selectedZonesToAssign.length > 0) {
      setZoneAssignments((prev) => ({
        ...prev,
        [selectedUser.email]: selectedZonesToAssign,
      }));
    }

    // Reset state
    setSelectedUser(null);
    setInvitationMessage("");
    setSelectedZonesToAssign([]);
    setViewState("main");
  }, [selectedUser, permission, sharedUsers, selectedZonesToAssign]);

  const removePerson = useCallback((emailAddress: string) => {
    setSharedUsers((prev) => prev.filter((u) => u.email !== emailAddress));
    // Remove zone assignments for this person
    setZoneAssignments((prev) => {
      const newAssignments = { ...prev };
      delete newAssignments[emailAddress];
      return newAssignments;
    });
  }, []);

  const changeAccess = useCallback(
    (emailAddress: string, newAccess: "viewer" | "editor" | "signer") => {
      setSharedUsers((prev) =>
        prev.map((u) =>
          u.email === emailAddress ? { ...u, access: newAccess } : u,
        ),
      );
      // If changing away from signer, remove zone assignments
      if (newAccess !== "signer") {
        setZoneAssignments((prev) => {
          const newAssignments = { ...prev };
          delete newAssignments[emailAddress];
          return newAssignments;
        });
      }
    },
    [],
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

  const handleDone = useCallback(async () => {
    if (!document?._id || !user || !isOwner) return;

    setIsSaving(true);
    try {
      const ownerEntry = {
        userId: user.id,
        email: user.email || "",
        displayName: user.displayName || user.email || null,
        access: "owner" as const,
        status: "active" as const,
        invitedAt: document.createdAt?.toString(),
      };

      const sharedWithOwner = [
        ownerEntry,
        ...sharedUsers.filter((u) => u.email !== user.email),
      ];

      const signatureRequests = sharedUsers
        .filter((u) => u.access === "signer" && u.status === "active")
        .map((u) => ({
          id: `${u.email}-${Date.now()}`,
          email: u.email,
          displayName: u.displayName,
          userId: u.userId,
          requestedBy: user.id,
          status: "pending" as const,
          requestedAt: new Date().toISOString(),
        }));

      // Handle zone assignments based on user selections
      let updatedZones = document.signatureZones;
      if (Object.keys(zoneAssignments).length > 0) {
        // @ts-ignore
        updatedZones = document.signatureZones?.map((zone) => {
          // Find which email this zone should be assigned to
          for (const [email, zoneIds] of Object.entries(zoneAssignments)) {
            if (
              zoneIds.includes(zone.id) &&
              zone.assignedTo.email === "unassigned"
            ) {
              return {
                ...zone,
                assignedTo: {
                  email,
                  name: sharedUsers.find((u) => u.email === email)?.displayName,
                },
              };
            }
          }
          return zone;
        });
      }

      const success = await updateDocument(document._id, {
        sharing: {
          isShared: sharedWithOwner.length > 1,
          sharedWith: sharedWithOwner,
          settings: {
            allowEditorsShare,
            editorsCanDownload,
            viewersCanDownload,
          },
        },
        signatureRequests:
          signatureRequests.length > 0 ? signatureRequests : [],
        signatureZones: updatedZones,
      });

      if (success) {
        onOpenChange(false);
        // Mark as saved since sharing settings update was successful
        editorActions.markAsSaved();
      } else {
        alert("Failed to update sharing settings");
      }
    } catch (error) {
      console.error("Failed to save sharing settings:", error);
      alert("Failed to update sharing settings");
    } finally {
      setIsSaving(false);
    }
  }, [
    document,
    sharedUsers,
    zoneAssignments,
    updateDocument,
    onOpenChange,
    user,
    isOwner,
    allowEditorsShare,
    editorsCanDownload,
    viewersCanDownload,
  ]);

  const getInitials = (name?: string | null, email?: string | null) => {
    const displayName = name || email || "?";
    return displayName.charAt(0).toUpperCase();
  };

  // Main view
  if (viewState === "main") {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          showCloseButton={false}
          className="p-0 bg-background w-full h-full max-w-full max-h-full top-0 left-0 translate-x-0 translate-y-0 rounded-none md:max-w-4xl md:max-h-[90vh] md:w-auto md:h-auto md:top-[50%] md:left-[50%] md:translate-x-[-50%] md:translate-y-[-50%] md:rounded-lg"
        >
          <DialogHeader className="px-6 pt-6 pb-4">
            <div className="flex items-center justify-between gap-x-4">
              <DialogTitle className="text-lg md:text-xl text-left">
                Share &quot;{document.title}&quot;
              </DialogTitle>
              <div className="flex items-center gap-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <HelpCircle className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Learn about sharing</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setViewState("settings")}
                    >
                      <Settings className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Settings</p>
                  </TooltipContent>
                </Tooltip>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => onOpenChange(false)}
                >
                  <XIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </DialogHeader>

          <div className="px-6 pb-6 space-y-4 max-h-[60vh] overflow-y-auto">
            {/* Search input with autocomplete */}
            <Popover open={searchOpen} onOpenChange={setSearchOpen}>
              <PopoverTrigger asChild>
                <div className="relative">
                  <Input
                    placeholder="Add people, groups, spaces, and calendar events"
                    value={searchQuery}
                    autoFocus={true}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchOpen(true);
                    }}
                    onFocus={() => setSearchOpen(true)}
                    onKeyDown={handleSearchKeyDown}
                    className="w-full"
                  />
                  {isSearching && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    </div>
                  )}
                </div>
              </PopoverTrigger>
              {(searchResults.length > 0 || searchError || isSearching) && (
                <PopoverContent
                  className="w-[var(--radix-popover-trigger-width)] p-0"
                  align="start"
                >
                  {searchError ? (
                    <div className="p-4 text-sm text-destructive">
                      {searchError}
                    </div>
                  ) : isSearching ? (
                    <div className="p-4 flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Searching...
                    </div>
                  ) : searchResults.length > 0 ? (
                    <Command>
                      <CommandList>
                        <CommandEmpty>No users found</CommandEmpty>
                        <CommandGroup>
                          {searchResults.map((result) => (
                            <CommandItem
                              key={result.id}
                              onSelect={() => selectUser(result)}
                              className="flex items-center gap-3 px-3 py-2"
                            >
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="bg-primary -foreground text-sm">
                                  {getInitials(result.displayName, result.email)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium truncate">
                                  {result.displayName || result.email}
                                </div>
                                {result.displayName && (
                                  <div className="text-xs text-muted-foreground truncate">
                                    {result.email}
                                  </div>
                                )}
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  ) : null}
                </PopoverContent>
              )}
            </Popover>

            {/* People with access */}
            <Collapsible
              open={showPeopleWithAccess}
              onOpenChange={setShowPeopleWithAccess}
            >
              <div className="flex items-center justify-between">
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" size="sm" className="px-0">
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${showPeopleWithAccess ? "" : "-rotate-90"}`}
                    />
                    <span className="text-sm font-medium ml-1">
                      People with access
                    </span>
                  </Button>
                </CollapsibleTrigger>
                <div className="flex items-center gap-1">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Mail className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Send email</p>
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={copyLink}
                      >
                        {linkCopied ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Copy link</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>

              <CollapsibleContent className="space-y-2 mt-2">
                {/* Owner */}
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-blue-500 text-white">
                        {getInitials(user?.displayName, user?.email)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-sm font-medium">
                        {user?.displayName || user?.email} (you)
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {user?.email}
                      </div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    Owner
                  </Badge>
                </div>

                {/* Shared users */}
                {sharedUsers
                  .filter(
                    (u) => u.access !== "owner" && u.email !== user?.email,
                  )
                  .map((sharedUser) => (
                    <div
                      key={sharedUser.email}
                      className="flex items-center justify-between py-2"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback
                            className="text-white"
                            style={{ backgroundColor: "var(--lexa-primary)" }}
                          >
                            {getInitials(
                              sharedUser.displayName,
                              sharedUser.email,
                            )}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">
                            {sharedUser.displayName || sharedUser.email}
                          </div>
                          <div className="text-xs text-muted-foreground truncate">
                            {sharedUser.email}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Select
                          value={sharedUser.access}
                          onValueChange={(
                            value: "viewer" | "editor" | "signer",
                          ) => changeAccess(sharedUser.email, value)}
                        >
                          <SelectTrigger className="w-28 h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="viewer">Viewer</SelectItem>
                            <SelectItem value="editor">Editor</SelectItem>
                            <SelectItem value="signer">Signer</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9"
                          onClick={() => removePerson(sharedUser.email)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
              </CollapsibleContent>
            </Collapsible>

            {/* General access */}
            <div className="pt-2 space-y-3">
              <div className="text-sm font-medium">General access</div>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-muted">
                  <Lock className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <Select
                    value={generalAccess}
                    onValueChange={(value: GeneralAccess) =>
                      setGeneralAccess(value)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="restricted">Restricted</SelectItem>
                      <SelectItem value="anyone-with-link">
                        Anyone with the link
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    {generalAccess === "restricted"
                      ? "Only people with access can open with the link"
                      : "Anyone on the internet with the link can view"}
                  </p>
                </div>
              </div>
            </div>

            {/* Copy link button */}
            <div className="flex items-center gap-2 pt-2">
              <Button variant="outline" onClick={copyLink} className="flex-1">
                <Link2 className="h-4 w-4 mr-2" />
                Copy link
              </Button>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2 px-6 py-4 border-t">
            <Button onClick={handleDone} disabled={isSaving}>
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
        </DialogContent>
      </Dialog>
    );
  }

  // Send invitation view
  if (viewState === "send-invitation" && selectedUser) {
    return (
      <Dialog
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setViewState("main");
            setSelectedUser(null);
          }
          onOpenChange(isOpen);
        }}
      >
        <DialogContent className="p-0 bg-background w-full h-full max-w-full max-h-full top-0 left-0 translate-x-0 translate-y-0 rounded-none md:max-w-4xl md:max-h-[90vh] md:w-auto md:h-auto md:top-[50%] md:left-[50%] md:translate-x-[-50%] md:translate-y-[-50%] md:rounded-lg">
          <DialogHeader className="px-6 pt-6 pb-4 gap-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setViewState("main");
                setSelectedUser(null);
              }}
              className="w-fit px-2"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
            <DialogTitle className="text-lg md:text-xl text-left">
              Share &quot;{document.title}&quot;
            </DialogTitle>
          </DialogHeader>

          <div className="px-6 space-y-4">
            {/* Selected user chip */}
            <div className="flex items-center gap-2 p-2 border rounded-md">
              <div className="flex items-center gap-2 flex-1 min-w-0 bg-muted rounded px-3 py-1.5">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="bg-primary -foreground text-xs">
                    {getInitials(selectedUser.displayName, selectedUser.email)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium truncate">
                  {selectedUser.displayName || selectedUser.email}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5 ml-auto"
                  onClick={() => {
                    setSelectedUser(null);
                    setViewState("main");
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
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
                  <SelectItem value="viewer">Viewer</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="signer">Signer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Unassigned zones assignment (only for signers) */}
            {permission === "signer" && unassignedZones.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Assign Signature Zones ({selectedZonesToAssign.length}/
                  {unassignedZones.length} selected)
                </Label>
                <div className="max-h-[25vh] overflow-y-auto border border-border rounded-md bg-muted/30">
                  <div className="space-y-2 p-3">
                    {/* Select all checkbox */}
                    <div className="flex items-center gap-3 p-4 bg-card rounded-lg border border-border hover:bg-muted/50 hover:border-primary/50 transition-colors">
                      <Checkbox
                        id="select-all-zones"
                        checked={
                          selectedZonesToAssign.length ===
                          unassignedZones.length
                        }
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedZonesToAssign(
                              unassignedZones.map((z) => z.id),
                            );
                          } else {
                            setSelectedZonesToAssign([]);
                          }
                        }}
                      />
                      <Label
                        htmlFor="select-all-zones"
                        className="text-sm font-semibold cursor-pointer"
                      >
                        Select All
                      </Label>
                    </div>

                    {/* Individual zone checkboxes */}
                    {unassignedZones.map((zone) => (
                      <div
                        key={zone.id}
                        className="flex items-center gap-3 p-4 border border-border rounded-lg hover:bg-muted/50 hover:border-primary/50 transition-colors bg-card"
                      >
                        <Checkbox
                          id={`zone-${zone.id}`}
                          checked={selectedZonesToAssign.includes(zone.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedZonesToAssign((prev) => [
                                ...prev,
                                zone.id,
                              ]);
                            } else {
                              setSelectedZonesToAssign((prev) =>
                                prev.filter((id) => id !== zone.id),
                              );
                            }
                          }}
                        />
                        <Label
                          htmlFor={`zone-${zone.id}`}
                          className="flex-1 text-sm cursor-pointer"
                        >
                          <span className="font-semibold block">
                            {zone.type === "signature"
                              ? "Signature"
                              : "Initial"}
                          </span>
                          <span className="text-muted-foreground text-xs">
                            Page {zone.pageNumber}
                            {zone.label && ` - ${zone.label}`}
                          </span>
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Select which zones this signer should sign
                </p>
              </div>
            )}

            {/* Notify people */}
            <div className="flex items-center gap-2">
              <Checkbox
                id="notify"
                checked={notifyPeople}
                onCheckedChange={(checked) =>
                  setNotifyPeople(checked as boolean)
                }
              />
              <Label htmlFor="notify" className="text-sm cursor-pointer">
                Notify people
              </Label>
            </div>

            {/* Message */}
            <div className="space-y-2">
              <Label htmlFor="message" className="text-sm">
                Message
              </Label>
              <Textarea
                id="message"
                placeholder="Add a message (optional)"
                value={invitationMessage}
                onChange={(e) => setInvitationMessage(e.target.value)}
                rows={4}
                className="resize-none"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2 px-6 py-4 border-t">
            <Button variant="outline" onClick={copyLink}>
              <Link2 className="h-4 w-4 mr-2" />
              Copy link
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setViewState("main");
                setSelectedUser(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={sendInvitation}>Send</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Settings view
  if (viewState === "settings") {
    return (
      <Dialog
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) setViewState("main");
          onOpenChange(isOpen);
        }}
      >
        <DialogContent className="p-0 bg-background w-full h-full max-w-full max-h-full top-0 left-0 translate-x-0 translate-y-0 rounded-none md:max-w-4xl md:max-h-[90vh] md:w-auto md:h-auto md:top-[50%] md:left-[50%] md:translate-x-[-50%] md:translate-y-[-50%] md:rounded-lg">
          <DialogHeader className="px-6 pt-6 pb-4 gap-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewState("main")}
              className="w-fit px-2"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
            <DialogTitle className="text-lg md:text-xl text-left">
              Settings for &quot;{document.title}&quot;
            </DialogTitle>
          </DialogHeader>

          <div className="px-6 pb-6 space-y-6 max-h-[60vh] overflow-y-auto">
            <div className="space-y-3">
              <h3 className="text-sm font-medium">Access</h3>
              <div className="flex items-start gap-3">
                <Checkbox
                  id="editors-share"
                  checked={allowEditorsShare}
                  onCheckedChange={(checked) =>
                    setAllowEditorsShare(checked as boolean)
                  }
                />
                <div className="flex-1">
                  <Label
                    htmlFor="editors-share"
                    className="text-sm cursor-pointer"
                  >
                    Allow editors to change permissions and share
                  </Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Editors can share this document with others and change their
                    permissions
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-medium">
                People who can download, copy, and print
              </h3>
              <div className="flex items-center gap-3">
                <Checkbox
                  id="editors-download"
                  checked={editorsCanDownload}
                  onCheckedChange={(checked) =>
                    setEditorsCanDownload(checked as boolean)
                  }
                />
                <Label
                  htmlFor="editors-download"
                  className="text-sm cursor-pointer"
                >
                  Editors
                </Label>
              </div>
              <div className="flex items-center gap-3">
                <Checkbox
                  id="viewers-download"
                  checked={viewersCanDownload}
                  onCheckedChange={(checked) =>
                    setViewersCanDownload(checked as boolean)
                  }
                />
                <Label
                  htmlFor="viewers-download"
                  className="text-sm cursor-pointer"
                >
                  Commenters and viewers
                </Label>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2 px-6 py-4 border-t">
            <Button onClick={() => setViewState("main")}>Done</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return null;
}
