"use client";

import { useCallback, useEffect, useId, type KeyboardEvent } from "react";
import { Editor } from "@tiptap/react";
import { cn } from "@/lib/utils";

interface PaginationSwitchProps {
  editor?: Editor;
  enabled: boolean;
  onChange: (next: boolean) => void;
  variant?: "toolbar" | "sheet";
  className?: string;
}

export function PaginationSwitch({
  editor,
  enabled,
  onChange,
  variant = "toolbar",
  className,
}: PaginationSwitchProps) {
  const sheet = variant === "sheet";
  const switchId = useId();
  const labelId = `${switchId}-pagination-label`;

  const toggle = useCallback(() => {
    onChange(!enabled);
  }, [enabled, onChange]);

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        toggle();
      }
    },
    [toggle]
  );

  // When used without external state (legacy compat), sync with editor storage
  useEffect(() => {
    if (!editor) return;
    const storage = editor.storage.PaginationPlus as
      | { enabled?: boolean }
      | undefined;
    if (storage?.enabled !== undefined && storage.enabled !== enabled) {
      onChange(storage.enabled);
    }
  }, [editor]); // eslint-disable-line react-hooks/exhaustive-deps

  const trackH = sheet ? "h-10 w-[3.25rem]" : "h-7 w-12";
  const thumb = sheet ? "size-8" : "size-6";
  const thumbOff = sheet ? "left-1" : "left-0.5";
  const thumbOn = sheet
    ? "left-[calc(100%-0.25rem-2rem)]"
    : "left-[calc(100%-0.125rem-1.5rem)]";

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-lg border border-border bg-background shadow-sm",
        sheet
          ? "w-full flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
          : "shrink-0 px-2.5 py-1",
        className
      )}
    >
      <div className={cn("min-w-0 flex-1", sheet && "w-full")}>
        <p
          id={labelId}
          className={cn(
            "font-semibold leading-tight text-foreground",
            sheet ? "text-base" : "text-sm"
          )}
        >
          Pagination
        </p>
        {sheet && (
          <p className="mt-0.5 text-sm text-muted-foreground">
            {enabled
              ? "Page breaks and headers are shown."
              : "Pagination is turned off."}
          </p>
        )}
      </div>

      <div
        className={cn(
          "flex shrink-0 items-center gap-2",
          sheet && "w-full justify-end sm:w-auto sm:justify-start"
        )}
      >
        <span
          className={cn(
            "inline-flex min-w-[2.25rem] select-none items-center justify-center rounded-md px-2 py-0.5 font-bold tabular-nums tracking-wide",
            sheet ? "text-xs" : "text-[10px]",
            enabled
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
              : "bg-muted text-muted-foreground"
          )}
          aria-hidden
        >
          {enabled ? "ON" : "OFF"}
        </span>

        <button
          type="button"
          role="switch"
          data-state={enabled ? "on" : "off"}
          aria-checked={enabled}
          aria-labelledby={labelId}
          onClick={toggle}
          onKeyDown={onKeyDown}
          className={cn(
            "relative box-border shrink-0 cursor-pointer rounded-full border-2 font-[inherit] shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)] transition-colors duration-200 ease-out",
            "!m-0 !min-h-0 !min-w-0 !p-0",
            "!outline-none focus:!outline-none focus-visible:!outline-none",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            trackH,
            enabled
              ? "border-emerald-800/50 !bg-emerald-600 dark:border-emerald-300/45 dark:!bg-emerald-500"
              : "border-zinc-500/80 !bg-zinc-300 dark:border-zinc-500 dark:!bg-zinc-600"
          )}
        >
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-1/2 -translate-y-1/2 rounded-full bg-white shadow-md ring-1 ring-black/10 transition-[left] duration-200 ease-out",
              thumb,
              enabled ? thumbOn : thumbOff
            )}
          />
        </button>
      </div>
    </div>
  );
}
