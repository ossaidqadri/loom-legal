"use client";

import { useCallback, useEffect, useState } from "react";
import { Editor } from "@tiptap/react";
import { cn } from "@/lib/utils";

interface PaginationSwitchProps {
  editor: Editor;
  className?: string;
}

export function PaginationSwitch({ editor, className }: PaginationSwitchProps) {
  const [enabled, setEnabled] = useState(true);

  // Sync initial state from editor storage
  useEffect(() => {
    const storage = editor.storage.PaginationPlus as
      | { enabled?: boolean }
      | undefined;
    setEnabled(storage?.enabled ?? true);
  }, [editor]);

  const handleToggle = useCallback(() => {
    const next = !enabled;
    setEnabled(next);
    if (next) {
      editor.chain().focus().enablePagination().run();
    } else {
      editor.chain().focus().disablePagination().run();
    }
  }, [enabled, editor]);

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-md border border-border bg-background px-2 py-1",
        className
      )}
    >
      <span
        className={cn(
          "inline-flex items-center justify-center rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums tracking-wide",
          enabled
            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
            : "bg-muted text-muted-foreground"
        )}
      >
        {enabled ? "ON" : "OFF"}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={handleToggle}
        className={cn(
          "relative box-border h-6 w-11 cursor-pointer rounded-full border-2 transition-colors duration-200 ease-out",
          "border-zinc-400 bg-zinc-300 dark:border-zinc-500 dark:bg-zinc-600",
          enabled && "!border-emerald-600 !bg-emerald-500 dark:!border-emerald-400 dark:!bg-emerald-400"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out",
            enabled && "translate-x-5"
          )}
        />
      </button>
    </div>
  );
}
