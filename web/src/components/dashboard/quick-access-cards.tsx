import React from "react";
import { useStore } from "@nanostores/react";
import { $UseQuickAccessCollections } from "@/state/dashboard";
import { FolderIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface QuickAccessCardProps {
  name: string;
  status: string; // e.g., "Active", "Drafts"
  itemCount: number;
  color?: string; // Optional background color for icon
}

const QuickAccessCard: React.FC<QuickAccessCardProps> = ({
  name,
  status,
  itemCount,
  color = "blue",
}) => {
  return (
    <div
      className="relative flex h-full hover:bg-muted-foreground/5 cursor-pointer py-2 w-full items-center justify-start gap-x-4 px-4 rounded-xl border hover:shadow-sm transition-all duration-300 ease-in-out"
      style={{
        animation: "fade-in 0.25s ease-in-out",
      }}
    >
      <div
        className="flex size-10 items-center justify-center rounded-full bg-opacity-10 p-0"
        style={{ backgroundColor: color }}
      >
        <FolderIcon className="h-6 w-6" />
      </div>
      <div className="mt-2 text-left">
        <h3 className="text-md m-0 p-0 font-medium">{name}</h3>
        <div className="text-sm text-muted-foreground">
          <span>{status}</span>
          <span>{itemCount} files</span>
        </div>
      </div>
    </div>
  );
};

function SkeletonCard() {
  return (
    <div className="flex flex-col space-y-3">
      <Skeleton className="h-[70px] w-full rounded-xl" />
    </div>
  );
}

export function QuickAccessCards() {
  const $data = useStore($UseQuickAccessCollections);

  return (
    <div
      className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-5"
      data-slot="card"
    >
      {!$data.loaded && [...new Array(8)].map((_, index) => (
        <SkeletonCard key={`skeleton-${index}`} />
      ))}
      {$data.loaded &&
        $data.items.slice(0, 8).map((item) => (
          <QuickAccessCard
            key={item.name}
            name={item.name}
            status={item.status}
            itemCount={item.itemCount}
            color={item.color || "blue"}
          />
        ))}
    </div>
  );
}