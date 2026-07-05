"use client";

import type { ITemplate } from "@shared-types/api/templates";
import { PiSpinner } from "react-icons/pi";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";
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

interface TemplatePreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: ITemplate | null;
  onUseTemplate: (template: ITemplate) => Promise<void>;
  isLoading?: boolean;
}

export function TemplatePreviewModal({
  open,
  onOpenChange,
  template,
  onUseTemplate,
  isLoading = false,
}: TemplatePreviewModalProps) {
  if (!template) return null;

  const handleUseTemplate = () => {
    onUseTemplate(template);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[95vw] sm:max-w-[90vw] md:max-w-6xl lg:max-w-7xl h-[85vh] sm:h-[90vh] max-h-[90vh] flex flex-col p-0 gap-0 bg-background">
        <DialogHeader className="px-3 sm:px-4 md:px-6 pt-3 sm:pt-4 md:pt-6 pb-2 sm:pb-3 border-b space-y-1.5 sm:space-y-2 shrink-0">
          <div className="space-y-1 sm:space-y-1.5">
            <DialogTitle className="text-lg sm:text-xl md:text-2xl break-words line-clamp-2">
              {template.name}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm md:text-base break-words line-clamp-2">
              {template.description}
            </DialogDescription>
          </div>

          {template.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 sm:gap-1.5">
              {template.tags.slice(0, 5).map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-y-auto overflow-x-hidden bg-neutral-100 [&::-webkit-scrollbar]:w-3 [&::-webkit-scrollbar-track]:bg-neutral-200 [&::-webkit-scrollbar-thumb]:bg-neutral-400 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-neutral-200 hover:[&::-webkit-scrollbar-thumb]:bg-neutral-500">
          <SimpleEditor
            title={template.name}
            previewMode={true}
            editable={false}
            initialContent={template.content}
          />
        </div>

        <DialogFooter className="px-3 sm:px-4 md:px-6 py-2.5 sm:py-3 border-t bg-muted/30 flex-col-reverse sm:flex-row gap-2 shrink-0">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
            className="h-8 sm:h-9 text-xs sm:text-sm w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            onClick={handleUseTemplate}
            disabled={isLoading}
            className="h-8 sm:h-9 text-xs sm:text-sm w-full sm:w-auto"
          >
            {isLoading ? (
              <>
                <PiSpinner className="h-3 w-3 sm:h-4 sm:w-4 animate-spin mr-2" />
                Creating...
              </>
            ) : (
              "Use Template"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
