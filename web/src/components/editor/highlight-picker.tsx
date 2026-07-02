import React from "react";
import { Highlighter, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { editorInstance } from "@/state/editor";
import { cn } from "@/lib/utils";

const HIGHLIGHT_COLORS = [
  { name: "Yellow", value: "#FFFF00" },
  { name: "Green", value: "#00FF00" },
  { name: "Blue", value: "#0000FF" },
  { name: "Red", value: "#FF0000" },
  { name: "Pink", value: "#FF00FF" },
  { name: "Orange", value: "#FFA500" },
  { name: "Cyan", value: "#00FFFF" },
  { name: "Lime", value: "#00FF7F" },
];

interface HighlightPickerProps {
  disabled?: boolean;
  currentHighlight?: string;
}

export function HighlightPicker({ disabled = false, currentHighlight }: HighlightPickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleHighlightSelect = (color: string) => {
    const editor = editorInstance.get();
    editor?.chain().focus().setHighlight({ color }).run();
    setIsOpen(false);
  };

  const handleClearHighlight = () => {
    const editor = editorInstance.get();
    editor?.chain().focus().unsetHighlight().run();
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className="h-8 w-8 p-0 transition-all bg-slate-400/20 hover:bg-slate-400/30"
        aria-label="Highlight color"
        title="Highlight color"
      >
        <div className="flex items-center">
          <Highlighter className="h-4 w-4" />
          <ChevronDown className="h-3 w-3 -ml-1" />
        </div>
      </Button>

      {isOpen && !disabled && (
        <div className="absolute top-full left-0 mt-2 bg-white rounded-lg shadow-lg border border-slate-200 z-50 p-3 min-w-56">
          {/* Highlight colors grid */}
          <div className="grid grid-cols-4 gap-2 mb-3">
            {HIGHLIGHT_COLORS.map((color) => (
              <button
                key={color.value}
                onClick={() => handleHighlightSelect(color.value)}
                className={cn(
                  "w-10 h-10 rounded border-2 transition-all hover:scale-110",
                  currentHighlight === color.value ? "border-black" : "border-slate-300"
                )}
                style={{ backgroundColor: color.value }}
                title={color.name}
                aria-label={color.name}
              />
            ))}
          </div>

          {/* Clear highlight option */}
          <div className="border-t border-slate-200 pt-3">
            <button
              onClick={handleClearHighlight}
              className="w-full text-xs px-2 py-1.5 text-slate-600 hover:bg-slate-100 rounded transition-colors"
            >
              Clear Highlight
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
