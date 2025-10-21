import type * as React from "react";

import { cn } from "@/lib/utils";

type TextareaProps = React.ComponentProps<"textarea"> & {
  variant?: "filled" | "outlined";
};

function Textarea({ className, variant = "outlined", ...props }: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive flex field-sizing-content min-h-20 w-full rounded-md border bg-transparent px-3 py-3 text-sm transition-[color,box-shadow,border] outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 min-h-12",
        variant === "outlined" 
          ? "border-input bg-background focus-visible:ring-[var(--shadow-1)]" 
          : "border-b border-input bg-transparent focus-visible:border-b-2 focus-visible:border-ring focus-visible:ring-ring/30",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
