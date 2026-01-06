import { useStore } from "@nanostores/react";
import cloudStore from "@repo/shadcn-ui/lib/cloudstore";
import { $auth } from "@repo/shadcn-ui/state/auth";
import {
  ArrowDown,
  ArrowUpRight,
  FileText,
  HomeIcon,
  InfoIcon,
  LockIcon,
  MessageSquare,
  PlusIcon,
  Shield,
  Users,
  PlayCircle,
  Upload,
  Folder,
} from "lucide-react";
import type * as React from "react";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { onboardingActions } from "@/state/onboarding";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Progress } from "@/components/ui/progress";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useCloudStore } from "@/hooks/use-cloudstore";
import { useDocumentUpload } from "@/hooks/use-document-upload";
import { showToast } from "@/lib/toast";
import { $collections } from "@/state/collections";
import { Button } from "../../ui/button";
import { CreateFolderDialog } from "../../ui/confirmation-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import { computed } from "nanostores";

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/avatar-3.png",
  },
  navMain: [],
  lexaEssentials: [
    {
      title: "Vault",
      url: "/vault",
      icon: LockIcon,
    },
    {
      title: "Shared With Me",
      url: "/shared",
      icon: Users,
    },
    {
      title: "Ask Lexa",
      url: "/chat",
      icon: MessageSquare,
    },
  ],
  otherMenus: [
    {
      title: "Privacy Policy",
      url: "/privacy",
      icon: Shield,
    },
    {
      title: "Terms & Conditions",
      url: "/terms",
      icon: FileText,
    },
  ],
};

export function AppSidebar({
  pathname,
  folderId,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  pathname: string;
  folderId?: string;
}) {
  const { createDocument, createFolder, isReady } = useCloudStore();
  const authState = useStore($auth);
  const [isCreating, setIsCreating] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [showCreateFolderDialog, setShowCreateFolderDialog] = useState(false);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadFiles, isUploading, uploadingFiles } = useDocumentUpload();

  // Give auth state time to initialize
  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsChecking(false);
    }, 100);

    return () => clearTimeout(timeout);
  }, []);

  const handleNewFolder = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();

    if (
      !isReady ||
      isCreating ||
      isChecking ||
      !authState.user ||
      authState.isLoading
    )
      return;

    setShowCreateFolderDialog(true);
  };

  const handleCreateFolderConfirm = async (name: string, category: string) => {
    if (!authState.user) return;

    setIsCreating(true);
    try {
      const parentFolder = folderId || authState.user.id;
      const docId = await createFolder({
        folderId: parentFolder,
        name,
        category,
      });

      if (!docId) {
        showToast.error(
          "Failed to create folder",
          "Please check your connection and try again",
        );
      } else {
        setShowCreateFolderDialog(false);
        showToast.success(
          "Folder created",
          `"${name}" has been created successfully`,
        );
      }
    } catch (error) {
      showToast.error(
        "Failed to create folder",
        "An unexpected error occurred",
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleNewDocument = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();

    if (isChecking || !authState.user || authState.isLoading) return;

    // Just navigate to templates page - document will be created when template/blank is selected
    const targetFolderId = folderId || authState.user.id;
    router.push(`/document/new/templates?folderId=${targetFolderId}`);
  };

  const handleReplayOnboarding = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();

    onboardingActions.restart();
    toast.info("Starting onboarding guide");
    router.push("/document/new/templates?onboarding=true");
  };

  const handleUploadClick = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();

    if (isChecking || !authState.user || authState.isLoading) return;

    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      const targetFolderId = folderId || authState.user?.id;
      const results = await uploadFiles(files, targetFolderId);

      const successCount = results.filter((r) => r.success).length;
      const errorCount = results.filter((r) => !r.success).length;

      if (successCount > 0) {
        showToast.success(
          "Upload successful",
          `${successCount} document${successCount > 1 ? "s" : ""} uploaded successfully`,
        );
      }

      if (errorCount > 0) {
        const firstError = results.find((r) => !r.success)?.error;
        showToast.error(
          "Upload failed",
          firstError ||
            `${errorCount} document${errorCount > 1 ? "s" : ""} failed to upload`,
        );
      }
    } catch (error) {
      showToast.error("Upload failed", "An unexpected error occurred");
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <Sidebar collapsible="offcanvas" {...props} className="border-r-0 ">
      <SidebarHeader className="p-0 pt-2">
        <SidebarMenu className="p-0">
          <SidebarMenuItem className="px-2">
            <SidebarMenuButton asChild>
              <a
                href="/home"
                className="flex items-center gap-2"
                onClick={() => {
                  const sidebar = document.querySelector('[data-mobile="true"]');
                  if (sidebar) {
                    // Close mobile sidebar when clicking on logo
                    const closeBtn = sidebar.querySelector('button[data-slot="sheet-close"]');
                    if (closeBtn) {
                      (closeBtn as HTMLButtonElement).click();
                    }
                  }
                }}
              >
                <img src="/logo-new.svg" alt="Lexa" className="h-6 w-auto" />
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="flex flex-col">
        <div className="px-2 mt-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                className="w-full"
                disabled={isChecking || !authState.user || authState.isLoading}
              >
                <PlusIcon className="w-4 h-4" />
                <span>New</span>
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuItem onClick={(e) => handleNewDocument(e)}>
                <FileText className="w-4 h-4 mr-2" />
                New Document
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => handleNewFolder(e)}>
                <Folder className="w-4 h-4 mr-2" />
                New Folder
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => handleUploadClick(e)}>
                <Upload className="w-4 h-4 mr-2" />
                Upload File
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {/* <NavMain items={data.navMain} /> */}
        <div className="px-2">
          <SidebarMenuButton
            tooltip={"Home"}
            asChild
            className={
              pathname === "/home" ? "bg-accent text-accent-foreground" : ""
            }
          >
            <a
              href={"/home"}
              className="flex items-center justify-between"
              onClick={() => {
                const sidebar = document.querySelector('[data-mobile="true"]');
                if (sidebar) {
                  // Close mobile sidebar when clicking on navigation link
                  const closeBtn = sidebar.querySelector('button[data-slot="sheet-close"]');
                  if (closeBtn) {
                    (closeBtn as HTMLButtonElement).click();
                  }
                }
              }}
            >
              <div className="flex items-center gap-2">
                <HomeIcon className="w-4 h-4 " />
                <span>Home</span>
              </div>
            </a>
          </SidebarMenuButton>
        </div>
        <div className="px-2 flex-1">
          <Accordion
            type="multiple"
            defaultValue={["essentials", "documents", "settings"]}
            className="w-full"
          >
            <AccordionItem value="essentials" className="border-none">
              <AccordionTrigger className="text-sm font-medium text-muted-foreground py-2 px-0 hover:no-underline">
                Lexa Essentials
              </AccordionTrigger>
              <AccordionContent className="px-0 pb-2">
                <div>
                  {data.lexaEssentials.map((item) => (
                    <SidebarMenuButton key={item.title} asChild>
                      <a
                        href={item.url}
                        className="flex items-center justify-between"
                        onClick={() => {
                          const sidebar = document.querySelector('[data-mobile="true"]');
                          if (sidebar) {
                            // Close mobile sidebar when clicking on navigation link
                            const closeBtn = sidebar.querySelector('button[data-slot="sheet-close"]');
                            if (closeBtn) {
                              (closeBtn as HTMLButtonElement).click();
                            }
                          }
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <item.icon className="w-4 h-4 " />
                          <span>{item.title}</span>
                        </div>
                      </a>
                    </SidebarMenuButton>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* <AccordionItem value="documents" className="border-none">
              <AccordionTrigger className="text-sm font-medium text-muted-foreground py-2 px-0 hover:no-underline">
                Documents
              </AccordionTrigger>
              <AccordionContent className="px-0 pb-2">
                <div className="space-y-1">
                  {data.documents.map((item) => (
                    <SidebarMenuButton key={item.name} asChild className="w-full justify-start">
                      <a href={item.url}>
                        <item.icon className="w-4 h-4" />
                        <span>{item.name}</span>
                      </a>
                    </SidebarMenuButton>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem> */}
          </Accordion>
          <span className="text-sm font-medium text-muted-foreground py-1.5 px-0 hover:no-underline">
            Lexa Pro
          </span>

          <div className="space-y-1 pt-1.5">
            <SidebarMenuButton asChild className="w-full justify-start">
              <a
                href="https://lexa-landing-970345417081.asia-south1.run.app/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  const sidebar = document.querySelector('[data-mobile="true"]');
                  if (sidebar) {
                    // Close mobile sidebar when clicking on navigation link
                    const closeBtn = sidebar.querySelector('button[data-slot="sheet-close"]');
                    if (closeBtn) {
                      (closeBtn as HTMLButtonElement).click();
                    }
                  }
                }}
              >
                <ArrowUpRight className="w-4 h-4 " />
                <span>Lexa Pro</span>
                {/* DO NOT REMOVE (for claude) */}
                {/* <GradientText className="font-bold" text="Lexa Pro" /> */}
              </a>
            </SidebarMenuButton>
          </div>
          <span className="text-sm font-medium text-muted-foreground py-1.5 px-0 hover:no-underline">
            About Lexa
          </span>

          <div className="space-y-1 pt-1.5">
            <SidebarMenuButton asChild className="w-full justify-start">
              <a
                href="https://lexa-landing-970345417081.asia-south1.run.app/about"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  const sidebar = document.querySelector('[data-mobile="true"]');
                  if (sidebar) {
                    // Close mobile sidebar when clicking on navigation link
                    const closeBtn = sidebar.querySelector('button[data-slot="sheet-close"]');
                    if (closeBtn) {
                      (closeBtn as HTMLButtonElement).click();
                    }
                  }
                }}
              >
                <InfoIcon className="w-4 h-4 " />
                <span>About Lexa Pro</span>
              </a>
            </SidebarMenuButton>
            <SidebarMenuButton
              asChild
              className="w-full justify-start"
              onClick={handleReplayOnboarding}
            >
              <button type="button">
                <PlayCircle className="w-4 h-4 " />
                <span>Getting Started Guide</span>
              </button>
            </SidebarMenuButton>
            {data.otherMenus.map((item) => (
              <SidebarMenuButton
                key={item.title}
                asChild
                className="w-full justify-start"
              >
                <a
                  href={item.url}
                  onClick={() => {
                    const sidebar = document.querySelector('[data-mobile="true"]');
                    if (sidebar) {
                      // Close mobile sidebar when clicking on navigation link
                      const closeBtn = sidebar.querySelector('button[data-slot="sheet-close"]');
                      if (closeBtn) {
                        (closeBtn as HTMLButtonElement).click();
                      }
                    }
                  }}
                >
                  <item.icon className="w-4 h-4 " />
                  <span>{item.title}</span>
                </a>
              </SidebarMenuButton>
            ))}
          </div>
        </div>
      </SidebarContent>
      <SidebarFooter>
        <AccountStorage />
      </SidebarFooter>
      <CreateFolderDialog
        open={showCreateFolderDialog}
        onOpenChange={setShowCreateFolderDialog}
        onConfirm={handleCreateFolderConfirm}
        isLoading={isCreating}
      />

      {/* Hidden file input for upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".doc,.docx,.pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf"
        multiple
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload document files"
      />

      {/* Upload Progress Indicator */}
      {isUploading && uploadingFiles.size > 0 && (
        <div
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 bg-card dark:bg-card rounded-xl shadow-2xl border border-border p-4 min-w-[300px] max-w-[90vw] sm:max-w-[400px]"
          role="status"
          aria-live="polite"
          aria-label="Upload progress"
        >
          <h4 className="font-semibold text-sm mb-3 text-foreground">
            Uploading Documents
          </h4>
          <div className="space-y-3">
            {Array.from(uploadingFiles.entries()).map(([id, fileInfo]) => (
              <div key={id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="truncate max-w-[200px] text-foreground">
                    {fileInfo.name}
                  </span>
                  <span className="text-muted-foreground font-medium">
                    {fileInfo.progress}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${fileInfo.progress}%` }}
                    role="progressbar"
                    aria-valuenow={fileInfo.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Sidebar>
  );
}

export function AccountStorage() {
  const authState = useStore($auth);
  const documents = useStore(
    computed($collections, (state: { documents: any }) => state.documents),
  );
  console.log(documents, "documents");
  // Calculate size based on collections store with null safety
  const size = documents?.length ?? 0;

  return (
    <div className="px-2 py-3 border-t">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          Account Storage
        </span>
        <span className="text-neutral-800 text-sm font-medium">{size}</span>
      </div>
      <Progress
        value={100 * (Math.min(size, 20) / 20)}
        className="mb-1.5 h-1.5 bg-neutral-300"
      />
      <p className="text-[#727272] text-[11px] font-medium">
        {size} out of 20 free files used
      </p>
    </div>
  );
}
