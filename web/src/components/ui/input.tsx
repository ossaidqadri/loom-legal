import type * as React from "react";

import { cn } from "@/lib/utils";

type InputProps = React.ComponentProps<"input"> & {
  variant?: "filled" | "outlined";
};

function Input({ className, type, variant = "outlined", ...props }: InputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground h-11 w-full min-w-0 rounded-md border bg-transparent px-3 py-2.5 text-sm transition-[color,box-shadow,border] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 min-h-11",
        variant === "outlined" 
          ? "border-input bg-background focus-visible:border-ring focus-visible:ring-[var(--shadow-1)] focus-visible:ring-ring/50" 
          : "border-b border-input bg-transparent focus-visible:border-b-2 focus-visible:border-ring focus-visible:ring-ring/30",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
