"use client";

import { Editor } from "@tiptap/react";
import { PAGE_SIZES, type PageSize } from "tiptap-pagination-plus";
import { cn } from "@/lib/utils";

const PAGE_OPTIONS: { label: string; value: PageSize }[] = [
  { label: "A4", value: { ...PAGE_SIZES.A4, marginTop: 76, marginBottom: 76 } },
  { label: "A3", value: { ...PAGE_SIZES.A3, marginTop: 76, marginBottom: 76 } },
  { label: "A5", value: PAGE_SIZES.A5 },
  { label: "Letter", value: PAGE_SIZES.LETTER },
  { label: "Legal", value: PAGE_SIZES.LEGAL },
  { label: "Tabloid", value: PAGE_SIZES.TABLOID },
];

interface PageSizeSelectProps {
  editor: Editor;
  className?: string;
}

export function PageSizeSelect({ editor, className }: PageSizeSelectProps) {
  return (
    <select
      onChange={(e) => {
        const size = PAGE_OPTIONS.find((o) => o.label === e.target.value);
        if (size) {
          editor.chain().focus().updatePageSize(size.value).run();
        }
      }}
      className={cn(
        "cursor-pointer rounded border border-border bg-background px-2 py-1 text-sm text-foreground",
        className
      )}
    >
      {PAGE_OPTIONS.map((opt) => (
        <option key={opt.label} value={opt.label}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
