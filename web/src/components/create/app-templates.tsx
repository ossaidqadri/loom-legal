import { useStore } from "@nanostores/react";
import Color from "@tiptap/extension-color";
import ListItem from "@tiptap/extension-list-item";
import TextAlign from "@tiptap/extension-text-align";
import { FontSize, TextStyle } from "@tiptap/extension-text-style";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useRouter } from "next/navigation";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import type { IconType } from "react-icons";
import {
  PiAirplane,
  PiArticle,
  PiBookOpen,
  PiBriefcase,
  PiBuilding,
  PiBuildings,
  PiCalendar,
  PiCamera,
  PiCaretLeft,
  PiCaretRight,
  PiCertificate,
  PiChartLineUp,
  PiCheckCircle,
  PiClock,
  PiCode,
  PiCurrencyDollar,
  PiDesk,
  PiFactory,
  PiFileText,
  PiFilmSlate,
  PiFlask,
  PiGavel,
  PiGear,
  PiGift,
  PiGlobe,
  PiGraduationCap,
  PiHandshake,
  PiHouse,
  PiLock,
  PiMegaphone,
  PiNote,
  PiPackage,
  PiPalette,
  PiPlus,
  PiProhibit,
  PiReceipt,
  PiSeal,
  PiShareNetwork,
  PiShield,
  PiShieldCheck,
  PiShoppingCart,
  PiSpinner,
  PiStamp,
  PiStorefront,
  PiTruck,
  PiUser,
  PiUsers,
  PiUsersThree,
  PiWarehouse,
  PiWarning,
  PiWrench,
  PiX,
} from "react-icons/pi";
import { TemplatePreviewModal } from "@/components/create/template-preview-modal";
import { TableKit } from "@/components/tiptap-node/table-node/extensions/table-node-extension";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { createDocument } from "@/lib/firestore-service";
import { onboardingToasts } from "@/lib/onboarding-toasts";
import { showToast } from "@/lib/toast";
import { $auth } from "@/state/auth";
import { onboardingActions } from "@/state/onboarding";

interface TemplateCardProps {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  content: string;
  tier?: "free" | "pro" | "enterprise";
  onClick?: () => void;
}

interface Template {
  id: string;
  name: string;
  description: string;
  group: string;
  tags: string[];
  content: string;
  isPublic: boolean;
  createdAt: string;
  tier?: "free" | "pro" | "enterprise";
}

// Map template categories to appropriate icons
const _getTemplateIcon = (category: string, title: string): IconType => {
  const categoryLower = category.toLowerCase();
  const _titleLower = title.toLowerCase();

  // Specific category matches (most specific first)
  if (categoryLower.includes("assignment of shares")) return PiUsersThree;
  if (categoryLower.includes("child travel consent")) return PiAirplane;
  if (
    categoryLower.includes("warehouse lease") ||
    categoryLower.includes("warehouse")
  )
    return PiWarehouse;
  if (categoryLower.includes("commercial lease")) return PiBuildings;
  if (categoryLower.includes("coworking space")) return PiDesk;
  if (
    categoryLower.includes("bill of sale") ||
    categoryLower.includes("sale deed")
  )
    return PiReceipt;
  if (categoryLower.includes("deed of trust")) return PiSeal;
  if (
    categoryLower.includes("power of attorney") ||
    categoryLower.includes("guarantee")
  )
    return PiStamp;
  if (categoryLower.includes("indemnity")) return PiShield;
  if (
    categoryLower.includes("release of liability") ||
    categoryLower.includes("waiver")
  )
    return PiWarning;

  // Legal & IP
  if (
    categoryLower.includes("trademark") ||
    categoryLower.includes("patent") ||
    categoryLower.includes("ip agreement")
  )
    return PiGavel;
  if (categoryLower.includes("nda") || categoryLower.includes("confidential"))
    return PiShieldCheck;
  if (categoryLower.includes("non-compete")) return PiProhibit;

  // Financial & Business
  if (
    categoryLower.includes("fixed price") ||
    categoryLower.includes("lump sum")
  )
    return PiCurrencyDollar;
  if (categoryLower.includes("time & materials")) return PiClock;
  if (categoryLower.includes("investor")) return PiChartLineUp;
  if (categoryLower.includes("shareholder")) return PiChartLineUp;
  if (categoryLower.includes("franchise")) return PiStorefront;
  if (categoryLower.includes("buy-sell")) return PiHandshake;
  if (categoryLower.includes("business transfer")) return PiHandshake;

  // Licensing & Certification
  if (
    categoryLower.includes("licensing") ||
    categoryLower.includes("license") ||
    categoryLower.includes("eula")
  )
    return PiCertificate;
  if (categoryLower.includes("beta") || categoryLower.includes("testing"))
    return PiFlask;

  // People & Groups
  if (
    categoryLower.includes("ambassador") ||
    categoryLower.includes("influencer")
  )
    return PiUsers;
  if (categoryLower.includes("referral")) return PiUsers;
  if (categoryLower.includes("board") || categoryLower.includes("director"))
    return PiUsersThree;

  // Contracts & Agreements
  if (categoryLower.includes("booking")) return PiCalendar;
  if (
    categoryLower.includes("contract amendment") ||
    categoryLower.includes("renewal")
  )
    return PiNote;
  if (
    categoryLower.includes("terms of use") ||
    categoryLower.includes("rfp") ||
    categoryLower.includes("request for proposal")
  )
    return PiArticle;
  if (categoryLower.includes("master services")) return PiBriefcase;

  // Industry Specific
  if (categoryLower.includes("cybersecurity")) return PiLock;
  if (
    categoryLower.includes("software") ||
    categoryLower.includes("technology transfer") ||
    categoryLower.includes("web development")
  )
    return PiCode;
  if (categoryLower.includes("photography")) return PiCamera;
  if (
    categoryLower.includes("stunt performer") ||
    categoryLower.includes("film")
  )
    return PiFilmSlate;
  if (categoryLower.includes("exhibition")) return PiCamera;

  // General categories
  if (categoryLower.includes("share") || categoryLower.includes("stock"))
    return PiShareNetwork;
  if (
    categoryLower.includes("copyright") ||
    categoryLower.includes("author") ||
    categoryLower.includes("publisher")
  )
    return PiBookOpen;
  if (categoryLower.includes("lease") || categoryLower.includes("rental"))
    return PiHouse;
  if (
    categoryLower.includes("consulting") ||
    categoryLower.includes("freelancer")
  )
    return PiBriefcase;
  if (categoryLower.includes("design")) return PiPalette;
  if (
    categoryLower.includes("domain") ||
    categoryLower.includes("online course")
  )
    return PiGlobe;
  if (
    categoryLower.includes("employee") ||
    categoryLower.includes("employment")
  )
    return PiUser;
  if (
    categoryLower.includes("equipment") ||
    categoryLower.includes("fleet maintenance")
  )
    return PiWrench;
  if (categoryLower.includes("freight") || categoryLower.includes("logistics"))
    return PiTruck;
  if (
    categoryLower.includes("partnership") ||
    categoryLower.includes("joint venture")
  )
    return PiHandshake;
  if (categoryLower.includes("llc") || categoryLower.includes("llp"))
    return PiBuilding;
  if (
    categoryLower.includes("manufacturing") ||
    categoryLower.includes("distributor")
  )
    return PiFactory;
  if (
    categoryLower.includes("teacher") ||
    categoryLower.includes("course") ||
    categoryLower.includes("education")
  )
    return PiGraduationCap;
  if (
    categoryLower.includes("vendor") ||
    categoryLower.includes("supplier") ||
    categoryLower.includes("supply")
  )
    return PiPackage;
  if (categoryLower.includes("wedding") || categoryLower.includes("event"))
    return PiGift;
  if (
    categoryLower.includes("marketing") ||
    categoryLower.includes("advertising")
  )
    return PiMegaphone;
  if (
    categoryLower.includes("service") ||
    categoryLower.includes("maintenance")
  )
    return PiGear;
  if (
    categoryLower.includes("subcontract") ||
    categoryLower.includes("handyman")
  )
    return PiWrench;
  if (categoryLower.includes("quality")) return PiCheckCircle;
  if (
    categoryLower.includes("merchandise") ||
    categoryLower.includes("purchasing")
  )
    return PiShoppingCart;

  // Default icon
  return PiFileText;
};

const TemplateCard: React.FC<TemplateCardProps> = ({
  title,
  description,
  category,
  content,
  tier,
  onClick,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);

  // Intersection Observer to detect when card enters viewport
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsInView(true);
        }
      },
      {
        rootMargin: "100px", // Start loading 100px before card enters viewport
        threshold: 0.01,
      },
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Only initialize editor when card is in/near viewport
  const previewEditor = useEditor(
    {
      immediatelyRender: false,
      extensions: [
        StarterKit.configure({
          heading: false,
        }),
        Underline,
        TextStyle,
        FontSize,
        Color,
        ListItem,
        TextAlign.configure({
          types: ["heading", "paragraph"],
          alignments: ["left", "center", "right", "justify"],
          defaultAlignment: "left",
        }),
        TableKit,
      ],
      content: content || "",
      editable: false,
      editorProps: {
        attributes: {
          class: "text-xs leading-tight",
        },
      },
    },
    isInView ? [content] : undefined, // undefined prevents editor creation until in view
  );

  return (
    <Card
      ref={cardRef}
      className="w-full group cursor-pointer transition-all border-none duration-200 hover:shadow-md hover:border-accent disabled:opacity-50"
      style={{
        animation: "fade-in 0.25s ease-in-out",
      }}
      onClick={onClick}
    >
      <CardContent className="p-0">
        <div className="aspect-[3/4] group-hover:shadow-xl group-hover:outline outline-muted bg-transparent group-hover:bg-muted duration-150 transition-all rounded-md mb-3 overflow-hidden relative">
          {tier && tier !== "free" && (
            <div className="absolute top-2 right-2 z-10">
              <Badge
                variant={tier === "enterprise" ? "default" : "secondary"}
                className="text-[10px] px-2 py-0.5 font-semibold uppercase"
              >
                <PiLock className="w-2.5 h-2.5 mr-1" />
                {tier}
              </Badge>
            </div>
          )}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {isInView && previewEditor ? (
              <EditorContent
                editor={previewEditor}
                className="px-4 text-[0.5rem] leading-tight line-clamp-[20] opacity-70 [&_h1]:text-[0.65rem] [&_h1]:font-semibold [&_h1]:mb-1 [&_h2]:text-[0.55rem] [&_h2]:font-medium [&_h2]:mb-0.5 [&_h3]:text-[0.5rem] [&_h3]:font-medium"
              />
            ) : (
              <div className="text-[0.5rem] leading-tight opacity-30 text-muted-foreground">
                {/* Subtle placeholder while editor loads */}
              </div>
            )}
          </div>
        </div>

        <div className="px-4">
          <h3 className="font-semibold text-sm mb-1 line-clamp-2 break-words">
            {title}
          </h3>

          <p className="text-xs text-muted-foreground mb-3 line-clamp-2 break-words">
            {description}
          </p>

          <Badge
            variant="secondary"
            className="text-xs px-2 py-1 rounded-full truncate max-w-full block"
          >
            {category}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};

function SkeletonCard() {
  return (
    <div className="w-full">
      <Skeleton className="aspect-[3/4] rounded-md mb-3" />
      <div className="grid grid-cols-1 gap-y-4">
        <Skeleton className="h-4 w-full rounded-full" />
        <Skeleton className="h-4 w-12 rounded-full" />
      </div>
    </div>
  );
}

interface TemplatesProps {
  folderId?: string | null;
  isOnboarding?: boolean;
  templateId?: string | null;
}

const SKELETON_CARD_KEYS = [
  "skeleton-1",
  "skeleton-2",
  "skeleton-3",
  "skeleton-4",
  "skeleton-5",
  "skeleton-6",
  "skeleton-7",
  "skeleton-8",
];

export function Templates({
  folderId,
  isOnboarding = false,
  templateId,
}: TemplatesProps) {
  const authState = useStore($auth);
  const [loadingTemplateId, setLoadingTemplateId] = useState<string | null>(
    null,
  );
  const [templates, setTemplates] = useState<Template[]>([]);
  const [totalTemplates, setTotalTemplates] = useState(0);
  const [allTags, setAllTags] = useState<string[]>([]);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(true);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isCreatingFromPreview, setIsCreatingFromPreview] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const templatesPerPage = 8;
  const router = useRouter();
  const openedTemplateIdRef = useRef<string | null>(null);

  // DEBUG: Track component lifecycle
  useEffect(() => {
    const mountId = Math.random().toString(36).substr(2, 9);
    console.log(`[Templates] Component MOUNTED - ID: ${mountId}`);
    return () => {
      console.log(`[Templates] Component UNMOUNTED - ID: ${mountId}`);
    };
  }, []);

  // Onboarding toasts
  useEffect(() => {
    if (isOnboarding) {
      onboardingActions.start();
      onboardingToasts.templates.start();
    }
  }, [isOnboarding]);

  // Fetch templates from API with pagination and tag filtering
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        setIsLoadingTemplates(true);
        const params = new URLSearchParams({
          page: currentPage.toString(),
          limit: templatesPerPage.toString(),
        });

        if (selectedTag) {
          params.append("tag", selectedTag);
        }

        const response = await fetch(`/api/templates?${params.toString()}`);
        if (!response.ok) {
          console.error(
            "[Templates] Failed to fetch templates:",
            response.status,
          );
          setIsLoadingTemplates(false);
          return;
        }
        const result = await response.json();

        if (result.success) {
          console.log(
            `[Templates] Loaded page ${currentPage}:`,
            result.count,
            "templates (total:",
            result.total,
            selectedTag ? `filtered by tag: ${selectedTag}` : "",
            ")",
          );
          setTemplates(result.data);
          setTotalTemplates(result.total);
          setAllTags(result.allTags || []);
        } else {
          console.error("[Templates] Failed to fetch templates:", result.error);
        }
      } catch (error) {
        console.error("[Templates] Failed to fetch templates:", error);
      } finally {
        setIsLoadingTemplates(false);
      }
    };

    fetchTemplates();
  }, [currentPage, selectedTag]);

  // Auto-open template preview when templateId is provided (e.g., from search)
  useEffect(() => {
    const fetchAndOpenTemplate = async () => {
      if (!templateId) return;
      if (openedTemplateIdRef.current === templateId) return;

      try {
        const response = await fetch(`/api/templates/${templateId}`);
        if (!response.ok) {
          console.error(
            "[Templates] Failed to fetch template:",
            response.status,
          );
          return;
        }
        const result = await response.json();

        if (result.success && result.data) {
          openedTemplateIdRef.current = templateId;
          setPreviewTemplate(result.data);
          setIsPreviewOpen(true);
        } else {
          console.error(
            "[Templates] Failed to fetch template by ID:",
            result.error,
          );
        }
      } catch (error) {
        console.error("[Templates] Error fetching template by ID:", error);
      }
    };

    fetchAndOpenTemplate();
  }, [templateId]);

  const handleTemplateCardClick = (template: Template) => {
    setPreviewTemplate(template);
    setIsPreviewOpen(true);
  };

  const handleUseTemplate = async (template: Template) => {
    setIsCreatingFromPreview(true);

    try {
      console.log(
        "[Templates] Creating document from template:",
        template.name,
      );
      const parentFolder = folderId || authState.user?.id;

      const docId = await createDocument({
        folderId: parentFolder,
        title: template.name,
        initialContent:
          template.content ||
          `<h1>${template.name}</h1><p>Content for ${template.name} goes here...</p>`,
      });

      if (docId) {
        console.log("[Templates] Document created with ID:", docId);

        if (isOnboarding) {
          localStorage.setItem("lexa-onboarding-template-selected", "true");
        }

        await new Promise((resolve) => setTimeout(resolve, 500));
        const url = isOnboarding
          ? `/document/${docId}?onboarding=true`
          : `/document/${docId}`;
        router.push(url);
      } else {
        console.error("[Templates] Failed to create document from template");
        showToast.error("Document creation failed", "Please try again.");
        setIsCreatingFromPreview(false);
      }
    } catch (error) {
      console.error(
        "[Templates] Error creating document from template:",
        error,
      );
      showToast.error("Document creation failed", "Please try again.");
      setIsCreatingFromPreview(false);
    }
  };

  const handleBlankDocumentClick = async () => {
    setLoadingTemplateId("blank");

    try {
      // Always create a new blank document
      console.log("[Templates] Creating new blank document");
      const parentFolder = folderId || authState.user?.id;

      const docId = await createDocument({
        folderId: parentFolder,
        title: `Untitled Document ${new Date().toLocaleDateString()}`,
        initialContent: "<p></p>",
      });

      if (docId) {
        console.log("[Templates] Blank document created with ID:", docId);

        if (isOnboarding) {
          localStorage.setItem("lexa-onboarding-template-selected", "true");
        }

        // Wait a bit for CloudStore to propagate the creation
        await new Promise((resolve) => setTimeout(resolve, 300));
        const url = isOnboarding
          ? `/document/${docId}?onboarding=true`
          : `/document/${docId}`;
        router.push(url);
      } else {
        showToast.error("Document creation failed", "Please try again.");
      }
    } catch (error) {
      console.error("Failed to create blank document:", error);
      showToast.error("Document creation failed", "Please try again.");
    } finally {
      setLoadingTemplateId(null);
    }
  };

  // Pagination calculations (server-side pagination)
  const totalPages = Math.ceil(totalTemplates / templatesPerPage);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      handlePageChange(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      handlePageChange(currentPage - 1);
    }
  };

  const handleTagSelect = (tag: string | null) => {
    setSelectedTag(tag);
    setCurrentPage(1); // Reset to first page when changing filter
  };

  return (
    <>
      {/* Tag Filter Dropdown */}
      {!isLoadingTemplates && allTags.length > 0 && (
        <div className="mb-6 flex items-center gap-3">
          <span className="text-sm font-medium text-muted-foreground">
            Filter by tag:
          </span>
          <Select
            value={selectedTag || "all"}
            onValueChange={(value) =>
              handleTagSelect(value === "all" ? null : value)
            }
          >
            <SelectTrigger className="w-[280px]">
              <SelectValue placeholder="All tags" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All tags</SelectItem>
              {allTags.map((tag) => (
                <SelectItem key={tag} value={tag}>
                  {tag}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedTag && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleTagSelect(null)}
              className="h-8"
            >
              <PiX className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {isLoadingTemplates &&
          SKELETON_CARD_KEYS.map((key) => <SkeletonCard key={key} />)}
        {!isLoadingTemplates && (
          <Card
            className="w-full group cursor-pointer transition-all border-none duration-200 hover:shadow-md hover:border-accent disabled:opacity-50"
            style={{
              animation: "fade-in 0.25s ease-in-out",
            }}
            onClick={
              loadingTemplateId === "blank"
                ? undefined
                : handleBlankDocumentClick
            }
          >
            <CardContent className="p-0">
              {/* Template Preview */}
              <div className="aspect-[3/4] group-hover:shadow-xl group-hover:outline duration-300 transition-all rounded-md bg-muted mb-3 flex items-center justify-center overflow-hidden">
                {loadingTemplateId === "blank" ? (
                  <PiSpinner className="h-6 w-6 text-muted-foreground animate-spin" />
                ) : (
                  <PiPlus className="h-8 w-8 text-muted-foreground" />
                )}
              </div>

              <div className="px-4">
                {/* Title */}
                <h3 className="font-semibold text-sm mb-1 line-clamp-2 break-words">
                  Blank
                </h3>

                {/* Description */}
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2 break-words">
                  Start fresh with a crisp new document
                </p>
              </div>
            </CardContent>
          </Card>
        )}
        {!isLoadingTemplates &&
          templates.map((template) => (
            <TemplateCard
              key={template.id}
              id={template.id}
              title={template.name}
              description={template.description}
              category={template.group}
              tags={template.tags}
              content={template.content}
              tier={template.tier}
              onClick={() => handleTemplateCardClick(template)}
            />
          ))}
      </div>

      {/* Pagination Controls */}
      {!isLoadingTemplates && totalTemplates > templatesPerPage && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrevPage}
            disabled={currentPage === 1}
          >
            <PiCaretLeft className="h-4 w-4" />
            Previous
          </Button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (pageNumber) => {
                // Show first page, last page, current page, and pages around current
                const showPage =
                  pageNumber === 1 ||
                  pageNumber === totalPages ||
                  (pageNumber >= currentPage - 1 &&
                    pageNumber <= currentPage + 1);

                const showEllipsis =
                  (pageNumber === currentPage - 2 && currentPage > 3) ||
                  (pageNumber === currentPage + 2 &&
                    currentPage < totalPages - 2);

                if (showEllipsis) {
                  return (
                    <span
                      key={pageNumber}
                      className="px-2 text-muted-foreground"
                    >
                      ...
                    </span>
                  );
                }

                if (!showPage) return null;

                return (
                  <Button
                    key={pageNumber}
                    variant={currentPage === pageNumber ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageChange(pageNumber)}
                    className="min-w-[40px]"
                  >
                    {pageNumber}
                  </Button>
                );
              },
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
          >
            Next
            <PiCaretRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      <TemplatePreviewModal
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        template={previewTemplate}
        onUseTemplate={handleUseTemplate}
        isLoading={isCreatingFromPreview}
      />

      {isOnboarding && (
        <Button
          variant="outline"
          size="sm"
          className="fixed bottom-4 right-4 z-50"
          onClick={() => {
            onboardingToasts.dismissAll();
            onboardingActions.skip();
            router.replace("/document/new/templates");
          }}
        >
          Skip Tour
        </Button>
      )}
    </>
  );
}
