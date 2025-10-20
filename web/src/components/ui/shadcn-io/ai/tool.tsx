import { Badge } from "@repo/shadcn-ui/components/ui/badge";
import { Button } from "@repo/shadcn-ui/components/ui/button";
import { 
  CheckCircleIcon, 
  CircleIcon, 
  ClockIcon, 
  ChevronDownIcon,
  WrenchIcon, 
  XCircleIcon 
} from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@repo/shadcn-ui/lib/utils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@repo/shadcn-ui/components/ui/collapsible";
import { Task, TaskContent, TaskTrigger } from "./task";

export type ToolStatus = "input-streaming" | "input-available" | "output-available" | "output-error";

export type ToolProps = {
  status: ToolStatus;
  title: string;
  description: string;
} & ComponentProps<typeof Collapsible>;

export const Tool = ({ status, title, description, children, className, ...props }: ToolProps) => {
  const icons = {
    "input-streaming": <CircleIcon className="size-4 text-primary" />,
    "input-available": <ClockIcon className="size-4 animate-pulse text-primary" />,
    "output-available": <CheckCircleIcon className="size-4 text-green-600" />,
    "output-error": <XCircleIcon className="size-4 text-red-600" />,
  } as const;

  const labels = {
    "input-streaming": "Running",
    "input-available": "Pending",
    "output-available": "Complete",
    "output-error": "Error",
  } as const;

  return (
    <Collapsible className={cn("overflow-hidden rounded-lg border p-0", className)} {...props}>
      <div className="flex items-start justify-between p-4">
        <div>
          <h4 className="text-sm font-semibold">{title}</h4>
          <p className="text-xs text-foreground/80 mt-1">{description}</p>
        </div>
        <Badge className="rounded-full text-xs" variant="secondary">
          {icons[status]}
          {labels[status]}
        </Badge>
      </div>
      <CollapsibleContent className="p-4 pt-0 mt-4 border-t">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
};

export type ToolTasksProps = {
  title: string;
  description: string;
  tasks: {
    id: string;
    status: "pending" | "running" | "complete" | "error";
    title: string;
    description: string;
  }[];
} & ComponentProps<typeof Collapsible>;

export const ToolTasks = ({ title, description, tasks, ...props }: ToolTasksProps) => {
  const status: ToolStatus = tasks.some((task) => task.status === "error")
    ? "output-error"
    : tasks.some((task) => task.status === "running")
      ? "input-streaming"
      : tasks.every((task) => task.status === "complete")
        ? "output-available"
        : "input-available";

  return (
    <Collapsible {...props}>
      <div className="p-4">
        <div className="flex items-start gap-4">
          <WrenchIcon className="size-4 text-muted-foreground mt-0.5" />
          <div className="flex-1 space-y-4">
            <div>
              <h4 className="text-sm font-semibold">{title}</h4>
              <p className="text-xs text-foreground/80 mt-1">{description}</p>
            </div>
            <div className="space-y-3">
              {tasks.map((task) => (
                <Task key={task.id}>
                  <TaskTrigger title={task.title} />
                  <TaskContent>
                    {task.description}
                  </TaskContent>
                </Task>
              ))}
            </div>
          </div>
          <CollapsibleTrigger asChild>
            <Button className="h-8 w-8 p-0" size="sm" variant="outline">
              <ChevronDownIcon className="size-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
            </Button>
          </CollapsibleTrigger>
        </div>
      </div>
      <CollapsibleContent className="p-4 pt-0 mt-4 border-t">
        <div className="text-sm text-foreground/80">
          <p>Tool output will appear here...</p>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};