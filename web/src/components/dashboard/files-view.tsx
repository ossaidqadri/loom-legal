import { IconChevronDown, IconDots } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { useState, type ReactNode } from "react";
import type { IFileItem } from "@/types/Dashboard"; // Ensure this path is correct
import { formatDistanceToNow } from "date-fns";

export interface IFileViewProps {
  showHeadline?: boolean;
  headlineText?: string | ReactNode;
  files: IFileItem[];
  URLCreator: (file: IFileItem) => string;
}

export function FilesView({
  showHeadline,
  headlineText,
  files,
  URLCreator,
}: IFileViewProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <section className="mb-8">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        {showHeadline && (
          <div className="flex items-center justify-between mb-4">
            <div className="flex-1">
              <CollapsibleTrigger className="flex items-center gap-2 w-full text-left">
                <h2 className="text-xl font-semibold text-primary">
                  {headlineText || "Recent Drafts"}
                </h2>
                <IconChevronDown
                  className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </CollapsibleTrigger>
              <p className="text-sm text-muted-foreground mt-1">
                Your most recently accessed files and folders.
              </p>
            </div>
          </div>
        )}
        <CollapsibleContent className="space-y-3">
          {files.map((file) => (
            <a
              key={file.id}
              href={URLCreator(file)}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-4 p-4 bg-card border rounded-lg transition-all duration-200 hover:bg-muted/50 hover:border-border-hover cursor-pointer"
            >
              <div className="flex items-center gap-4 min-w-0 flex-grow">
                {/* File Preview */}
                <div className="flex-shrink-0 w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center bg-gray-100">
                  {file.meta.preview.type === "image" ? (
                    <img
                      src={file.meta.preview.src}
                      alt={file.name}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div
                      style={{ color: file.meta.preview.color }}
                      className="p-2"
                    >
                      {/* You would need to create a component to render the icon based on the string name */}
                      {/* For now, a placeholder */}
                      <span className="text-xl">📄</span>
                    </div>
                  )}
                </div>
                {/* File Details */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-foreground truncate">
                    {file.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                    <span>
                      {formatDistanceToNow(new Date(file.timestamp.createdAt), {
                        addSuffix: true,
                      })}
                    </span>
                    <span className="text-xl font-light leading-none">•</span>
                    <span className="truncate">
                      {file.sharing?.isShared ? "Shared" : "Private"}
                    </span>
                  </div>
                </div>
              </div>
              {/* Shared Users & Actions */}
              <div className="flex-shrink-0 flex items-center gap-2">
                {file.sharing?.isShared && (
                  <div className="flex -space-x-2 mr-2">
                    {file.sharing.sharedWith.slice(0, 3).map((user) => (
                      <div
                        key={user.id}
                        className="w-7 h-7 bg-primary-500 rounded-full border-2 border-background"
                      >
                        {/* Placeholder for user avatar */}
                        <div className="w-full h-full bg-gray-300 rounded-full flex items-center justify-center text-xs text-foreground">
                          {user.id.charAt(0).toUpperCase()}
                        </div>
                      </div>
                    ))}
                    {file.sharing.sharedWith.length > 3 && (
                      <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs text-muted-foreground border-2 border-background">
                        +{file.sharing.sharedWith.length - 3}
                      </div>
                    )}
                  </div>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-2 h-auto text-muted-foreground group-hover:text-foreground"
                >
                  <IconDots className="w-5 h-5" />
                </Button>
              </div>
            </a>
          ))}
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
}