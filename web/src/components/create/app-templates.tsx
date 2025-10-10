import React, { useState, useEffect } from "react";
import { FileText, Plus, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCloudStore } from "@/hooks/use-cloudstore";

interface TemplateCardProps {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  onClick?: () => void;
  isLoading?: boolean;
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
}

const TemplateCard: React.FC<TemplateCardProps> = ({
  id,
  title,
  description,
  category,
  tags,
  onClick,
  isLoading = false,
}) => {
  return (
    <Card
      className="w-full group cursor-pointer transition-all border-none duration-200 hover:shadow-md hover:border-accent disabled:opacity-50"
      style={{
        animation: "fade-in 0.25s ease-in-out",
      }}
      onClick={isLoading ? undefined : onClick}
    >
      <CardContent className="p-4">
        {/* Template Preview */}
        <div className="aspect-[3/4] group-hover:shadow-xl group-hover:border duration-150 transition-all rounded-md bg-neutral-200 mb-3 flex items-center justify-center overflow-hidden">
          {isLoading ? (
            <Loader2 className="h-6 w-6 text-muted-foreground animate-spin" />
          ) : (
            <FileText className="h-8 w-8 text-muted-foreground" />
          )}
        </div>

        {/* Title */}
        <h3 className="font-semibold text-sm mb-1 line-clamp-2 break-words">{title}</h3>

        {/* Description */}
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2 break-words">
          {description}
        </p>

        {/* Category Badge */}
        <Badge
          variant="secondary"
          className="text-xs px-2 py-1 rounded-full truncate max-w-full block"
        >
          {category}
        </Badge>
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

export function Templates() {
  const { createDocument, updateDocument } = useCloudStore();
  const [loadingTemplateId, setLoadingTemplateId] = useState<string | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(true);

  // Get document ID from URL if it exists
  const getDocIdFromUrl = () => {
    const pathSegments = window.location.pathname.split('/');
    const docIndex = pathSegments.indexOf('document');
    return docIndex !== -1 && pathSegments[docIndex + 1] ? pathSegments[docIndex + 1] : null;
  };

  // Fetch templates from API
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        setIsLoadingTemplates(true);
        const response = await fetch('/api/templates');
        const result = await response.json();

        if (result.success) {
          console.log('[Templates] Loaded templates from API:', result.count);
          setTemplates(result.data);
        } else {
          console.error('[Templates] Failed to fetch templates:', result.error);
        }
      } catch (error) {
        console.error('[Templates] Failed to fetch templates:', error);
      } finally {
        setIsLoadingTemplates(false);
      }
    };

    fetchTemplates();
  }, []);

  const handleTemplateClick = async (template: Template) => {
    setLoadingTemplateId(template.id);

    try {
      // Always create a new document from template
      console.log('[Templates] Creating document from template:', template.name);
      const docId = await createDocument({
        title: template.name,
        initialContent: template.content || `<h1>${template.name}</h1><p>Content for ${template.name} goes here...</p>`
      });

      if (docId) {
        console.log('[Templates] Document created with ID:', docId);
        // Wait for CloudStore to propagate
        await new Promise(resolve => setTimeout(resolve, 500));
        // Navigate to the new document
        window.location.href = `/document/${docId}`;
      } else {
        console.error('[Templates] Failed to create document from template');
      }
    } catch (error) {
      console.error('[Templates] Error creating document from template:', error);
    } finally {
      setLoadingTemplateId(null);
    }
  };

  const handleBlankDocumentClick = async () => {
    setLoadingTemplateId('blank');

    try {
      const existingDocId = getDocIdFromUrl();

      let docId: string | undefined;
      if (existingDocId) {
        // Just use existing document (it's already blank)
        docId = existingDocId;
      } else {
        // Create new blank document if no ID in URL
        docId = (await createDocument({
          title: `Untitled Document ${new Date().toLocaleDateString()}`,
          initialContent: '<p></p>'
        })) ?? undefined;

        if (docId) {
          // Wait a bit for CloudStore to propagate the creation
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      }

      if (docId) {
        window.location.href = `/document/${docId}`;
      }
    } catch (error) {
      console.error('Failed to create blank document:', error);
    } finally {
      setLoadingTemplateId(null);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {isLoadingTemplates && [...new Array(8)].map((_, index) => (
        <SkeletonCard key={`skeleton-${index}`} />
      ))}
      {!isLoadingTemplates && (
        <Card
          className="w-full group cursor-pointer transition-all border-none duration-200 hover:shadow-md hover:border-accent disabled:opacity-50"
          style={{
            animation: "fade-in 0.25s ease-in-out",
          }}
          onClick={loadingTemplateId === 'blank' ? undefined : handleBlankDocumentClick}
        >
          <CardContent className="p-4">
            {/* Template Preview */}
            <div className="aspect-[3/4] group-hover:shadow-xl group-hover:border duration-300 transition-all rounded-md bg-muted mb-3 flex items-center justify-center overflow-hidden">
              {loadingTemplateId === 'blank' ? (
                <Loader2 className="h-6 w-6 text-muted-foreground animate-spin" />
              ) : (
                <Plus className="h-8 w-8 text-muted-foreground" />
              )}
            </div>

            {/* Title */}
            <h3 className="font-semibold text-sm mb-1 line-clamp-2 break-words">Blank</h3>

            {/* Description */}
            <p className="text-xs text-muted-foreground mb-3 line-clamp-2 break-words">
              Start fresh with a crisp new document
            </p>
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
            onClick={() => handleTemplateClick(template)}
            isLoading={loadingTemplateId === template.id}
          />
        ))}
    </div>
  );
}
