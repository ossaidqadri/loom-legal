import React from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { editorActions } from "@/state/editor";
import { cn } from "@/lib/utils";

const PRESET_COLORS = [
  { name: "Black", value: "#000000" },
  { name: "Dark Gray", value: "#434343" },
  { name: "Medium Gray", value: "#666666" },
  { name: "Light Gray", value: "#999999" },
  { name: "White", value: "#FFFFFF" },
  { name: "Red", value: "#E74C3C" },
  { name: "Orange", value: "#E67E22" },
  { name: "Yellow", value: "#F1C40F" },
  { name: "Green", value: "#27AE60" },
  { name: "Teal", value: "#16A085" },
  { name: "Blue", value: "#3498DB" },
  { name: "Purple", value: "#8E44AD" },
  { name: "Pink", value: "#E91E63" },
];

interface ColorPickerProps {
  disabled?: boolean;
  currentColor?: string;
}

export function ColorPicker({ disabled = false, currentColor }: ColorPickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [customColor, setCustomColor] = React.useState(currentColor || "#000000");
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

  const handleColorSelect = (color: string) => {
    editorActions.setColor(color);
    setCustomColor(color);
    setIsOpen(false);
  };

  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const color = e.target.value;
    setCustomColor(color);
    editorActions.setColor(color);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className="h-8 w-10 p-0 transition-all bg-slate-400/20 hover:bg-slate-400/30"
        aria-label="Text color"
        title="Text color"
      >
        <div
          className="w-4 h-4 rounded border border-slate-400"
          style={{ backgroundColor: customColor }}
        />
        <ChevronDown className="h-3 w-3 ml-0.5" />
      </Button>

      {isOpen && !disabled && (
        <div className="absolute top-full left-0 mt-2 bg-white rounded-lg shadow-lg border border-slate-200 z-50 p-3 min-w-60">
          {/* Preset colors grid */}
          <div className="grid grid-cols-7 gap-2 mb-3">
            {PRESET_COLORS.map((color) => (
              <button
                key={color.value}
                onClick={() => handleColorSelect(color.value)}
                className={cn(
                  "w-6 h-6 rounded border-2 transition-all hover:scale-110",
                  customColor === color.value ? "border-black" : "border-slate-300"
                )}
                style={{ backgroundColor: color.value }}
                title={color.name}
                aria-label={color.name}
              />
            ))}
          </div>

          {/* Custom color input */}
          <div className="border-t border-slate-200 pt-3">
            <label className="text-xs text-slate-600 block mb-2 font-medium">
              Custom Color
            </label>
            <div className="flex gap-2">
              <input
                type="color"
                value={customColor}
                onChange={handleCustomColorChange}
                className="w-10 h-8 rounded cursor-pointer"
              />
              <input
                type="text"
                value={customColor}
                onChange={(e) => {
                  const value = e.target.value;
                  if (/^#[0-9A-F]{6}$/i.test(value)) {
                    setCustomColor(value);
                    editorActions.setColor(value);
                  }
                }}
                className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded"
                placeholder="#000000"
              />
            </div>
          </div>

          {/* Reset option */}
          <div className="border-t border-slate-200 mt-3 pt-3">
            <button
              onClick={() => {
                editorActions.unsetColor();
                setCustomColor("#000000");
                setIsOpen(false);
              }}
              className="w-full text-xs px-2 py-1.5 text-slate-600 hover:bg-slate-100 rounded transition-colors"
            >
              Clear Color
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
