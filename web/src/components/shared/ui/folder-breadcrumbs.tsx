import { useFolderBreadcrumbs } from "@/hooks/use-folder-breadcrumbs";

interface FolderBreadcrumbsProps {
  folderId?: string;
}

export function FolderBreadcrumbs({ folderId }: FolderBreadcrumbsProps) {
  const { breadcrumbs, isLoading } = useFolderBreadcrumbs(folderId);

  if (isLoading) {
    return (
      <div className="flex items-center text-sm text-muted-foreground">
        Loading...
      </div>
    );
  }

  if (breadcrumbs.length === 0) {
    return null;
  }

  const getItemUrl = (item: { id: string; name: string }) => {
    if (item.name === "Vault") {
      return "/vault";
    }
    return `/folder/${item.id}`;
  };

  return (
    <div className="flex items-center text-sm text-muted-foreground">
      {breadcrumbs.map((item, index) => {
        const isLast = index === breadcrumbs.length - 1;

        return (
          <span key={item.id} className="flex items-center">
            {index > 0 && <span className="mx-2">/</span>}
            {isLast ? (
              <span className="text-foreground font-medium">{item.name}</span>
            ) : (
              <a
                href={getItemUrl(item)}
                className="hover:text-foreground transition-colors cursor-pointer"
              >
                {item.name}
              </a>
            )}
          </span>
        );
      })}
    </div>
  );
}
