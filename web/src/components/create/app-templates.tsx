import React, { useState, useEffect } from "react";
import { FileText, Plus, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCloudStore } from "@/hooks/use-cloudstore";
import cloudStore from "@/lib/cloudstore";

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
  _id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  content: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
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
      className="w-full overflow-hidden group cursor-pointer transition-all border-none duration-200 hover:shadow-md hover:border-accent disabled:opacity-50"
      style={{
        animation: "fade-in 0.25s ease-in-out",
      }}
      onClick={isLoading ? undefined : onClick}
    >
      <CardContent className="px-0 py-0">
        {/* Template Preview */}
        <div className="aspect-[3/4] group-hover:shadow-xl group-hover:border duration-150 transition-all rounded-md bg-neutral-200 mb-3 flex items-center justify-center">
          {isLoading ? (
            <Loader2 className="h-6 w-6 text-muted-foreground animate-spin" />
          ) : (
            <FileText className="h-8 w-8 text-muted-foreground" />
          )}
        </div>

        {/* Title */}
        <h3 className="font-semibold text-sm mb-1 line-clamp-1">{title}</h3>

        {/* Description */}
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
          {description}
        </p>

        {/* Category Badge */}
        <Badge
          variant="secondary"
          className="mb-3 text-xs px-2 py-1 rounded-full"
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

  // Fetch templates from CloudStore
  useEffect(() => {
    if (!cloudStore) {
      setIsLoadingTemplates(false);
      return;
    }

    let watcher: any = null;

    const startWatching = async () => {
      try {
        const templatesCollection = cloudStore.collection('templates');
        const query = cloudStore.query.where('isPublic', 'EQUAL', true);

        watcher = templatesCollection.watch(query, ({ collection }: { collection: Template[] }) => {
          console.log('[Templates] Loaded templates from CloudStore:', collection.length);
          setTemplates(collection);
          setIsLoadingTemplates(false);
        });
      } catch (error) {
        console.error('[Templates] Failed to watch templates:', error);
        setIsLoadingTemplates(false);
      }
    };

    startWatching();

    return () => {
      if (watcher && typeof watcher.stop === 'function') {
        watcher.stop();
      }
    };
  }, []);

  const handleTemplateClick = async (template: Template) => {
    setLoadingTemplateId(template._id);

    try {
      const existingDocId = getDocIdFromUrl();

      let docId: string | undefined;
      if (existingDocId) {
        // Update existing document with template title and content
        const success = await updateDocument(existingDocId, {
          title: template.title,
          pages: [{
            id: existingDocId + '-page-1',
            content: template.content || `<h1>${template.title}</h1><p>Content for ${template.title} goes here...</p>`,
            format: 'Letter',
            pageNumber: 1,
          }],
          updatedAt: new Date(),
        });

        if (success) {
          docId = existingDocId;
          // Wait a bit for CloudStore to propagate the update
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      } else {
        // Create new document if no ID in URL
        docId = (await createDocument({
          title: template.title,
          initialContent: template.content || `<h1>${template.title}</h1><p>Content for ${template.title} goes here...</p>`
        })) ?? undefined;

        if (docId) {
          // Wait a bit for CloudStore to propagate the creation
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      }

      if (docId) {
        // Navigate to the document
        window.location.href = `/document/${docId}`;
      }
    } catch (error) {
      console.error('Failed to apply template:', error);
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
    <div className="grid grid-cols-2 gap-x-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {isLoadingTemplates && [...new Array(8)].map((_, index) => (
        <SkeletonCard key={`skeleton-${index}`} />
      ))}
      {!isLoadingTemplates && (
        <Card
          className="w-full group cursor-pointer overflow-hidden transition-all border-none duration-200 hover:shadow-md hover:border-accent disabled:opacity-50"
          style={{
            animation: "fade-in 0.25s ease-in-out",
          }}
          onClick={loadingTemplateId === 'blank' ? undefined : handleBlankDocumentClick}
        >
          <CardContent className="px-0 py-0">
            {/* Template Preview */}
            <div className="aspect-[3/4] group-hover:shadow-xl group-hover:border duration-300 transition-all rounded-md bg-muted mb-3 flex items-center justify-center">
              {loadingTemplateId === 'blank' ? (
                <Loader2 className="h-6 w-6 text-muted-foreground animate-spin" />
              ) : (
                <Plus className="h-8 w-8 text-muted-foreground" />
              )}
            </div>

            {/* Title */}
            <h3 className="font-semibold text-sm mb-1 line-clamp-1">Blank</h3>

            {/* Description */}
            <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
              Start fresh with a crisp new document
            </p>
          </CardContent>
        </Card>
      )}
      {!isLoadingTemplates &&
        templates.map((template) => (
          <TemplateCard
            key={template._id}
            id={template._id}
            title={template.title}
            description={template.description}
            category={template.category}
            tags={template.tags}
            onClick={() => handleTemplateClick(template)}
            isLoading={loadingTemplateId === template._id}
          />
        ))}
    </div>
  );
}
