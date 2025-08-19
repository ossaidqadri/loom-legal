import React from "react";
import { useStore } from "@nanostores/react";
import { $DocumentCreatorState } from "@/state/dashboard";
import { FileTextIcon, PlusIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface TemplateCardProps {
  title: string;
  description: string;
  category: string;
  tags: string[];
}

const TemplateCard: React.FC<TemplateCardProps> = ({
  title,
  description,
  category,
  tags,
}) => {
  return (
    <Card
      className="w-full overflow-hidden group cursor-pointer transition-all border-none duration-200 -hover:shadow-md hover:border-accent"
      style={{
        animation: "fade-in 0.25s ease-in-out",
      }}
    >
      <CardContent className="px-0 py-0">
        {/* Template Preview */}
        <div className="aspect-[3/4] group-hover:shadow-xl group-hover:border duration-300 transition-all rounded-md bg-muted mb-3 flex items-center justify-center">
          <FileTextIcon className="h-8 w-8 text-muted-foreground" />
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
  const $data = useStore($DocumentCreatorState);

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {!$data.loaded && [...new Array(8)].map((_, index) => (
        <SkeletonCard key={`skeleton-${index}`} />
      ))}
      {$data.loaded && (
        <Card
          className="w-full group cursor-pointer overflow-hidden transition-all border-none duration-200 -hover:shadow-md hover:border-accent"
          style={{
            animation: "fade-in 0.25s ease-in-out",
          }}
        >
          <CardContent className="px-0 py-0">
            {/* Template Preview */}
            <div className="aspect-[3/4] group-hover:shadow-xl group-hover:border duration-300 transition-all rounded-md bg-muted mb-3 flex items-center justify-center">
            {/* <PlusIcon/> */}
              <PlusIcon className="h-8 w-8 text-muted-foreground" />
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
      {$data.loaded &&
        $data.items.slice(0, 8).map((item) => (
          <TemplateCard
            key={item.id}
            title={item.title}
            description={item.description}
            category={item.category}
            tags={item.tags}
          />
        ))}
    </div>
  );
}