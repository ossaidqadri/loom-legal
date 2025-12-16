import { useState } from "react";
import Color from "@tiptap/extension-color";
import ListItem from "@tiptap/extension-list-item";
import TextAlign from "@tiptap/extension-text-align";
import { FontSize, TextStyle } from "@tiptap/extension-text-style";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { PiSpinner } from "react-icons/pi";
import {
  PaginationPlus,
  TableCellPlus,
  TableHeaderPlus,
  TablePlus,
  TableRowPlus,
} from "tiptap-pagination-plus";
import { useStore } from "@nanostores/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { $auth } from "@/state/auth";
import { canAccessTemplate } from "@/lib/templates/access-control";
import { TemplateUpgradeModal } from "./template-upgrade-modal";
import type { TemplateTier, UserPlan } from "@shared-types/api/templates";

interface Template {
  id: string;
  name: string;
  description: string;
  content: string;
  group: string;
  tags: string[];
  isPublic: boolean;
  createdAt: string;
  tier?: TemplateTier;
}

interface TemplatePreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: Template | null;
  onUseTemplate: (template: Template) => Promise<void>;
  isLoading?: boolean;
}

export function TemplatePreviewDialog({
  open,
  onOpenChange,
  template,
  onUseTemplate,
  isLoading = false,
}: TemplatePreviewDialogProps) {
  const authState = useStore($auth);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeRequired, setUpgradeRequired] = useState<TemplateTier>("pro");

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
        TablePlus,
        TableRowPlus,
        TableCellPlus,
        TableHeaderPlus,
        PaginationPlus.configure({
          pageHeight: 1056, // Letter height (11" × 96dpi) - matching the editor's DPI
          pageGap: 20,
          pageGapBorderSize: 1,
          pageBreakBackground: "var(--color-neutral-200)",
          pageHeaderHeight: 0,
          pageFooterHeight: 0,
          footerRight: "",
          footerLeft: "",
          headerRight: "",
          headerLeft: "",
          marginTop: 96, // 1" margins (1" × 96dpi)
          marginBottom: 96,
          marginLeft: 96,
          marginRight: 96,
          contentMarginTop: 0,
          contentMarginBottom: 0,
        }),
      ],
      content: template?.content || "",
      editable: false,
      editorProps: {
        attributes: {
          class:
            "prose prose-sm prose-stone dark:prose-invert max-w-none focus:outline-none",
        },
      },
    },
    [template?.content],
  );

  if (!template) return null;

  const handleUseTemplate = () => {
    // Check if user has access to this template
    const userPlan = (authState.user?.["@meta"]?.plan || "free") as UserPlan;
    const templateTier = template.tier || ("pro" as TemplateTier);

    if (!canAccessTemplate(userPlan, templateTier)) {
      setUpgradeRequired(templateTier);
      setShowUpgradeModal(true);
      return;
    }

    onUseTemplate(template);
  };

  return (
    <>
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-5xl max-h-[85vh] lg:max-h-[90vh] flex flex-col p-0 gap-0 bg-background">
        <DialogHeader className="px-3 sm:px-6 pt-3 sm:pt-6 pb-2 sm:pb-4 border-b space-y-2 sm:space-y-3">
          <div className="space-y-1.5 sm:space-y-2">
            <DialogTitle className="text-xl sm:text-2xl break-words">{template.name}</DialogTitle>
            <DialogDescription className="text-sm sm:text-base break-words">
              {template.description}
            </DialogDescription>
          </div>

          {template.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {template.tags.slice(0, 5).map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs px-2 py-0.5">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </DialogHeader>

        <ScrollArea className="flex-1 overflow-y-auto select-none">
          <div className="p-3 sm:p-6 min-h-full flex items-start justify-center select-none">
            <EditorContent
              editor={previewEditor}
              className="tiptap-pagination-container select-none"
              data-nosnippet
            />
          </div>
        </ScrollArea>

        <DialogFooter className="px-3 sm:px-6 py-2 sm:py-4 border-t bg-muted/30 flex-col-reverse sm:flex-row gap-2 sm:gap-0">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
            className="border-none h-9 text-sm"
          >
            Cancel
          </Button>
          <Button onClick={handleUseTemplate} disabled={isLoading} className="h-9 text-sm">
            {isLoading ? (
              <>
                <PiSpinner className="h-4 w-4 animate-spin mr-2" />
                Creating...
              </>
            ) : (
              "Use Template"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {template && (
      <TemplateUpgradeModal
        open={showUpgradeModal}
        onOpenChange={setShowUpgradeModal}
        templateName={template.name}
        requiredTier={upgradeRequired}
        currentPlan={(authState.user?.["@meta"]?.plan || "free") as UserPlan}
      />
    )}
  </>
  );
}
