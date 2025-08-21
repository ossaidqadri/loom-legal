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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Fragment, useState, type ReactNode } from "react";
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
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      {showHeadline && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1">
            <CollapsibleTrigger className="flex items-center gap-2 w-full text-left">
              <h2 className="text-xl font-semibold text-primary">
                {headlineText || "Recent Drafts"}
              </h2>
              <IconChevronDown
                className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                  }`}
              />
            </CollapsibleTrigger>
          </div>
        </div>
      )}
      <CollapsibleContent>
        <div className="bg-neutral-200 rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-muted-foreground font-medium p-2 md:p-4">Name</TableHead>
                <TableHead className="text-muted-foreground font-medium hidden sm:table-cell p-2 md:p-4">Reason suggested</TableHead>
                <TableHead className="text-muted-foreground font-medium hidden md:table-cell p-2 md:p-4">Owner</TableHead>
                <TableHead className="text-muted-foreground font-medium hidden lg:table-cell p-2 md:p-4">Location</TableHead>
                <TableHead className="w-12 p-2 md:p-4"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {files.map((file) => (
                <TooltipProvider key={file.id}>
                  <TableRow className="group border-t border-neutral-400 hover:bg-white/50 transition-colors cursor-pointer">
                    <TableCell 
                      className="p-0 sm:p-2 md:p-4" 
                      onClick={() => window.location.href = `/file/${file.id}`}
                    >
                      <div className="flex items-center gap-3 min-w-0 p-2 sm:p-0">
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
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-foreground truncate">
                              {file.name}
                            </span>
                            {file.sharing?.isShared && (
                              <IconUsers className="w-4 h-4 text-muted-foreground" />
                            )}
                          </div>
                          {/* Mobile-only info */}
                          <div className="sm:hidden text-sm text-muted-foreground mt-1">
                            You edited • {formatDistanceToNow(new Date(file.timestamp.createdAt), { addSuffix: true })}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground p-2 md:p-4">
                      You edited • {formatDistanceToNow(new Date(file.timestamp.createdAt), { addSuffix: true })}
                    </TableCell>

                    <TableCell className="hidden md:table-cell p-2 md:p-4">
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
                    </TableCell>

                    <TableCell className="hidden lg:table-cell p-2 md:p-4">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            className="flex items-center gap-1 px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm text-gray-700 transition-colors cursor-pointer"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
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
                    </TableCell>

                    <TableCell className="text-center p-2 md:p-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-1 h-auto text-muted-foreground group-hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => e.preventDefault()}
                      >
                        <IconDots className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                </TooltipProvider>
              ))}
            </TableBody>
          </Table>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}