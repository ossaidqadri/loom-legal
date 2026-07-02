import React from "react";
import { ChevronDown, AlignVerticalDistributeStart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { editorInstance } from "@/state/editor";
import { cn } from "@/lib/utils";

const LINE_HEIGHT_OPTIONS = [
  { label: "Single (1.0)", value: "1" },
  { label: "1.15", value: "1.15" },
  { label: "1.5", value: "1.5" },
  { label: "Double (2.0)", value: "2" },
];

interface SpacingControlsProps {
  disabled?: boolean;
}

export function SpacingControls({ disabled = false }: SpacingControlsProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [currentLineHeight, setCurrentLineHeight] = React.useState("1.5");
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

  const handleLineHeightChange = (value: string) => {
    const editor = editorInstance.get();
    if (editor) {
      editor.chain().focus().setLineHeight(value).run();
      setCurrentLineHeight(value);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className="h-8 w-8 p-0 transition-all bg-slate-400/20 hover:bg-slate-400/30"
        aria-label="Line spacing"
        title="Line spacing"
      >
        <div className="flex items-center">
          <AlignVerticalDistributeStart className="h-4 w-4" />
          <ChevronDown className="h-3 w-3 -ml-1" />
        </div>
      </Button>

      {isOpen && !disabled && (
        <div className="absolute top-full left-0 mt-2 bg-white rounded-lg shadow-lg border border-slate-200 z-50 min-w-52">
          {/* Line height options */}
          <div className="p-2">
            {LINE_HEIGHT_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => handleLineHeightChange(option.value)}
                className={cn(
                  "w-full text-left text-sm px-3 py-2 rounded transition-colors",
                  currentLineHeight === option.value
                    ? "bg-blue-100 text-blue-900"
                    : "hover:bg-slate-100 text-slate-700"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          {/* Paragraph spacing section */}
          <div className="border-t border-slate-200 p-3">
            <label className="text-xs text-slate-600 block mb-2 font-medium">
              Paragraph Spacing
            </label>
            <div className="space-y-2">
              <div>
                <label className="text-xs text-slate-500">Before (px)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  defaultValue="0"
                  onChange={(e) => {
                    const editor = editorInstance.get();
                    if (editor) {
                      const value = e.target.value;
                      editor
                        .chain()
                        .focus()
                        .updateAttributes("paragraph", {
                          style: `margin-top: ${value}px`,
                        })
                        .run();
                    }
                  }}
                  className="w-full px-2 py-1 text-xs border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500">After (px)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  defaultValue="0"
                  onChange={(e) => {
                    const editor = editorInstance.get();
                    if (editor) {
                      const value = e.target.value;
                      editor
                        .chain()
                        .focus()
                        .updateAttributes("paragraph", {
                          style: `margin-bottom: ${value}px`,
                        })
                        .run();
                    }
                  }}
                  className="w-full px-2 py-1 text-xs border border-slate-300 rounded"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
