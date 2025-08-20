import { IconChevronDown, IconDots, IconFolder, IconUsers } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useState, type ReactNode } from "react";
import type { IFileItem } from "@/types/Dashboard";
import { formatDistanceToNow } from "date-fns";

export interface IFileViewProps {
  showHeadline?: boolean;
  headlineText?: string | ReactNode;
  files: IFileItem[];
}

export function FilesView({
  showHeadline,
  headlineText,
  files,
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
            </div>
          </div>
        )}
        <CollapsibleContent>
          <div className="bg-neutral-200 rounded-lg overflow-hidden">
              {/* Table Header */}
              <div className="grid grid-cols-[1fr_200px_200px_150px_48px] gap-4 py-4 text-sm font-medium text-muted-foreground">
                <div>Name</div>
                <div>Reason suggested</div>
                <div>Owner</div>
                <div>Location</div>
                <div></div>
              </div>
              
              {/* Table Rows */}
              {files.map((file) => (
                <TooltipProvider key={file.id}>
                  <a
                    href={`/file/${file.id}`}
                    className="group grid grid-cols-[1fr_200px_200px_150px_48px] gap-4 px-4  border-t py-2 hover:bg-white/50 transition-colors cursor-pointer"
                  >
                    {/* Name Column */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                        {file.meta.preview.type === "image" ? (
                          <img
                            src={file.meta.preview.src}
                            alt={file.name}
                            className="object-cover w-full h-full rounded"
                          />
                        ) : (
                          <div
                            style={{ color: file.meta.preview.color }}
                            className="text-lg"
                          >
                            📄
                          </div>
                        )}
                      </div>
                      <span className="font-medium text-foreground truncate">
                        {file.name}
                      </span>
                      {file.sharing?.isShared && (
                        <IconUsers className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                  
                    {/* Reason Suggested Column */}
                    <div className="flex items-center text-sm text-muted-foreground truncate">
                      You edited • {formatDistanceToNow(new Date(file.timestamp.createdAt), { addSuffix: true })}
                    </div>
                    
                    {/* Owner Column */}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Tooltip>
                        <TooltipTrigger>
                          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-xs text-white font-medium">
                            me
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>You</p>
                        </TooltipContent>
                      </Tooltip>
                      <span className="truncate">me</span>
                    </div>
                    
                    {/* Location Column */}
                    <div className="flex items-center">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            className="flex items-center gap-1 px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm text-gray-700 transition-colors cursor-pointer"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              // Navigate to folder
                              const folderPath = file.sharing?.isShared ? "/shared" : "/drive";
                              window.location.href = folderPath;
                            }}
                          >
                            <IconFolder className="w-3 h-3" />
                            <span className="truncate">
                              {file.sharing?.isShared ? "Shared with me" : "My Drive"}
                            </span>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Go to {file.sharing?.isShared ? "Shared with me" : "My Drive"}</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  
                    {/* Actions Column */}
                    <div className="flex items-center justify-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-1 h-auto text-muted-foreground group-hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => e.preventDefault()}
                      >
                        <IconDots className="w-4 h-4" />
                      </Button>
                    </div>
                  </a>
                </TooltipProvider>
              ))}
            </div>
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
}