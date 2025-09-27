import React from "react";
import { FileText, Plus } from "lucide-react";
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
        <div className="aspect-[3/4] group-hover:shadow-xl group-hover:border duration-150 transition-all rounded-md bg-neutral-200 mb-3 flex items-center justify-center">
          <FileText className="h-8 w-8 text-muted-foreground" />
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
  const $data = {
    loaded: true, items: [
      {
        "id": "1",
        "title": "Power of Attorney",
        "description": "General power of attorney template for legal representation",
        "category": "Legal Documents",
        "tags": ["Power of Attorney", "Legal Representation", "Authorization"]
      },
      {
        "id": "2",
        "title": "Employment Contract",
        "description": "Standard employment contract compliant with Pakistani labor law",
        "category": "Employment Law",
        "tags": ["Employment", "Labor Law", "Contract"]
      },
      {
        "id": "3",
        "title": "Non-Disclosure Agreement",
        "description": "Confidentiality agreement for sensitive legal matters",
        "category": "Confidentiality",
        "tags": ["NDA", "Confidentiality", "Legal"]
      },
      {
        "id": "4",
        "title": "Civil Suit Petition",
        "description": "Template for filing civil litigation in district courts",
        "category": "Civil Litigation",
        "tags": ["Civil Suit", "Litigation", "Court Filing"]
      },
      {
        "id": "5",
        "title": "Criminal Bail Application",
        "description": "Standard bail application for criminal cases",
        "category": "Criminal Law",
        "tags": ["Bail", "Criminal", "Application"]
      },
      {
        "id": "6",
        "title": "Property Sale Deed",
        "description": "Property transfer deed template following land registration requirements",
        "category": "Property Law",
        "tags": ["Property", "Sale Deed", "Transfer"]
      },
      {
        "id": "7",
        "title": "Divorce Petition",
        "description": "Petition for dissolution of marriage under family law",
        "category": "Family Law",
        "tags": ["Divorce", "Family Law", "Marriage"]
      },
      {
        "id": "8",
        "title": "Writ Petition (Constitutional)",
        "description": "Constitutional petition template for fundamental rights violations",
        "category": "Constitutional Law",
        "tags": ["Writ Petition", "Constitutional", "Fundamental Rights"]
      },
      {
        "id": "9",
        "title": "Legal Notice",
        "description": "Formal legal notice template for pre-litigation communication",
        "category": "Legal Documents",
        "tags": ["Legal Notice", "Pre-Litigation", "Formal"]
      },
      {
        "id": "10",
        "title": "Affidavit",
        "description": "General affidavit template for sworn statements",
        "category": "Legal Documents",
        "tags": ["Affidavit", "Sworn Statement", "Legal"]
      },
      {
        "id": "11",
        "title": "Appeal Brief",
        "description": "Appellate court brief template for higher court appeals",
        "category": "Appellate Practice",
        "tags": ["Appeal", "Brief", "Appellate Court"]
      },
      {
        "id": "12",
        "title": "Company Registration",
        "description": "Corporate registration documents for SECP filing",
        "category": "Corporate Law",
        "tags": ["Company", "Registration", "Corporate"]
      }
    ]
  };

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
              <Plus className="h-8 w-8 text-muted-foreground" />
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