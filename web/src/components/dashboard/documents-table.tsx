import { CalendarIcon, FileIcon as DocumentIcon, FolderIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"; // Import ShadCN's Table component
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@/components/ui/shadcn-io/hover-card";

interface FileEntry {
  fileName: string;
  timestamp: string;
  reason: string;
  owner: string;
  location: string;
}

interface FileTableProps {
  title?: string;
  data: FileEntry[];
  viewAllLabel?: string;
  onViewAll?: () => void;
}

export function DocumentsTable({
  title = "Recent Activity",
  data,
  viewAllLabel = "View all",
  onViewAll,
}: FileTableProps) {
  return (
    <div>
      {/* Title and View All Button */}
      <div className="flex items-center justify-between mb-2">
        {/* <h3 className="text-lg font-semibold">{title}</h3> */}
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-sm font-medium text-primary hover:underline"
          >
            {viewAllLabel}
          </button>
        )}
      </div>

      {/* Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="max-w-xl">Name</TableHead>
            <TableHead>Reason Suggested</TableHead>
            <TableHead>Owner</TableHead>
            <TableHead>Location</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((entry, index) => (
            <TableRow key={index}>
              <TableCell className="font-medium py-3 sm:py-4">
                <div className="flex items-center gap-2">
                  <DocumentIcon className="size-8 text-muted-foreground" />
                  <div className="ml-4">
                    <span className="text-sm font-medium">{entry.fileName}</span>

                    <p className="text-sm text-muted-foreground">
                      {entry.timestamp}
                    </p>

                  </div>
                </div>
              </TableCell>
              <TableCell className="py-3 sm:py-4 text-sm">{entry.reason}</TableCell>
              <TableCell className="py-3 sm:py-4 cursor-pointer flex gap-x-2 items-center">
                <HoverCard>
                  <HoverCardTrigger asChild>
                    <Button variant="link">
                      <Avatar>
                        <AvatarImage src="https://github.com/shadcn.png" />
                        <AvatarFallback>CN</AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-sm">{entry.owner}</span>
                    </Button>
                  </HoverCardTrigger>
                  <HoverCardContent className="w-80">
                    <div className="flex justify-between gap-4">
                      <Avatar>
                        <AvatarImage src="https://github.com/vercel.png" />
                        <AvatarFallback>VC</AvatarFallback>
                      </Avatar>
                      <div className="space-y-1">
                        <h4 className="text-sm font-semibold">@nextjs</h4>
                        <p className="text-sm">
                          The React Framework – created and maintained by @vercel.
                        </p>
                        <div className="flex items-center pt-2">
                          <CalendarIcon className="mr-2 h-4 w-4 opacity-70" />
                          <span className="text-xs text-muted-foreground">
                            Joined December 2021
                          </span>
                        </div>
                      </div>
                    </div>
                  </HoverCardContent>
                </HoverCard>
              </TableCell>
              <TableCell className="py-3 sm:py-4">
                <Badge className="flex gap-x-2 text-sm">
                  <FolderIcon className="size-8" />
                  <a href="/">{entry.location}</a>
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}