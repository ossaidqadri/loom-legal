"use client";
import { useState, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { editorInstance } from "@/state/editor";

const fontFamilies = [
  { value: "var(--font-inter)", label: "Inter", category: "Sans Serif" },
  { value: "Arial", label: "Arial", category: "Sans Serif" },
  { value: "Calibri", label: "Calibri", category: "Sans Serif" },
  { value: "Helvetica", label: "Helvetica", category: "Sans Serif" },
  { value: "Verdana", label: "Verdana", category: "Sans Serif" },
  { value: "Tahoma", label: "Tahoma", category: "Sans Serif" },
  { value: "Trebuchet MS", label: "Trebuchet MS", category: "Sans Serif" },
  { value: "Century Gothic", label: "Century Gothic", category: "Sans Serif" },
  { value: "Candara", label: "Candara", category: "Sans Serif" },
  { value: "Corbel", label: "Corbel", category: "Sans Serif" },
  { value: "Impact", label: "Impact", category: "Sans Serif" },
  { value: "var(--font-roboto)", label: "Roboto", category: "Sans Serif" },
  { value: "var(--font-open-sans)", label: "Open Sans", category: "Sans Serif" },
  { value: "var(--font-lato)", label: "Lato", category: "Sans Serif" },
  { value: "var(--font-montserrat)", label: "Montserrat", category: "Sans Serif" },
  { value: "var(--font-noto-sans)", label: "Noto Sans", category: "Sans Serif" },
  { value: "Georgia", label: "Georgia", category: "Serif" },
  { value: "Times New Roman", label: "Times New Roman", category: "Serif" },
  { value: "Cambria", label: "Cambria", category: "Serif" },
  { value: "Constantia", label: "Constantia", category: "Serif" },
  { value: "Book Antiqua", label: "Book Antiqua", category: "Serif" },
  { value: "Palatino Linotype", label: "Palatino Linotype", category: "Serif" },
  { value: "Garamond", label: "Garamond", category: "Serif" },
  { value: "var(--font-playfair-display)", label: "Playfair Display", category: "Serif" },
  { value: "var(--font-merriweather)", label: "Merriweather", category: "Serif" },
  { value: "var(--font-pt-serif)", label: "PT Serif", category: "Serif" },
  { value: "var(--font-noto-serif)", label: "Noto Serif", category: "Serif" },
  { value: "var(--font-libre-baskerville)", label: "Libre Baskerville", category: "Serif" },
  { value: "var(--font-roboto-mono)", label: "Roboto Mono", category: "Monospace" },
  { value: "Consolas", label: "Consolas", category: "Monospace" },
  { value: "Monaco", label: "Monaco", category: "Monospace" },
  { value: "Courier New", label: "Courier New", category: "Monospace" },
  { value: "var(--font-inconsolata)", label: "Inconsolata", category: "Monospace" },
];

export function FontSelector({ disabled = false }: { disabled?: boolean }) {
  const [currentFont, setCurrentFont] = useState("var(--font-inter)");

  useEffect(() => {
    const editor = editorInstance.get();
    if (!editor) return;

    const updateFont = () => {
      const attrs = editor.getAttributes("textStyle");
      const fontFamily = attrs.fontFamily;

      if (fontFamily) {
        setCurrentFont(fontFamily);
      } else {
        // Only reset to Arial if we're in an empty paragraph with no formatting
        const isEmpty = editor.state.selection.empty && !editor.state.doc.textContent;
        if (isEmpty) {
          setCurrentFont("Arial");
        }
      }
    };

    editor.on("selectionUpdate", updateFont);
    editor.on("update", updateFont);

    updateFont();

    return () => {
      editor.off("selectionUpdate", updateFont);
      editor.off("update", updateFont);
    };
  }, []);

  const handleFontChange = (fontFamily: string) => {
    const editor = editorInstance.get();
    if (!editor) return;

    setCurrentFont(fontFamily);

    // Apply font family to selection or entire document
    try {
      editor.chain().focus().setFontFamily(fontFamily).run();
    } catch (error) {
      console.warn("Error setting font family:", error);
    }
  };

  const groupedFonts = fontFamilies.reduce(
    (acc, font) => {
      if (!acc[font.category]) {
        acc[font.category] = [];
      }
      acc[font.category].push(font);
      return acc;
    },
    {} as Record<string, typeof fontFamilies>,
  );

  // Find the matching font to display its label
  const currentFontLabel = fontFamilies.find((f) => f.value === currentFont)?.label || currentFont || "Arial";

  return (
    <Select
      value={currentFont}
      onValueChange={handleFontChange}
      disabled={disabled}
    >
      <SelectTrigger
        className="w-32 sm:w-36 h-7 sm:h-8 text-xs sm:text-sm hover:bg-muted/50 transition-colors"
        disabled={disabled}
      >
        <SelectValue placeholder="Select font">
          <span
            className="truncate"
            style={{ fontFamily: currentFont }}
          >
            {currentFontLabel}
          </span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="max-h-124 overflow-y-auto min-w-[220px] sm:min-w-[240px]">
        {Object.entries(groupedFonts).map(([category, fonts]) => ( 
          <div key={category}>
            <div className="px-3 py-1.5 sm:py-2 text-xs font-medium text-muted-foreground border-b bg-muted/30">
              {category}
            </div>
            {fonts.map((font) => (
              <SelectItem
                key={font.value}
                value={font.value}
                className="cursor-pointer hover:bg-accent transition-colors py-2 sm:py-3 px-2 sm:px-3 min-h-[40px] sm:min-h-[44px] flex items-center !outline-none !ring-0 !border-0 !focus:outline-none !focus:ring-0 !focus-visible:outline-none !focus-visible:ring-0"
              >
                <span
                  style={{ fontFamily: font.value }}
                  className="text-xs sm:text-sm truncate"
                >
                  {font.label}
                </span>
              </SelectItem>
            ))}
          </div>
        ))}
      </SelectContent>
    </Select>
  );
}
