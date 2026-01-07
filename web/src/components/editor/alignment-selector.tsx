import { useStore } from "@nanostores/react";
import { AlignCenter, AlignJustify, AlignLeft, AlignRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { editorActions, editorFormatState } from "@/state/editor";

type AlignmentType = "left" | "center" | "right" | "justify";

const alignmentOptions = [
  { value: "left", label: "Align Left", icon: AlignLeft },
  { value: "center", label: "Align Center", icon: AlignCenter },
  { value: "right", label: "Align Right", icon: AlignRight },
  { value: "justify", label: "Align Justify", icon: AlignJustify },
];

export function AlignmentSelector({ disabled = false }: { disabled?: boolean }) {
  const formatState = useStore(editorFormatState);

  // Determine current alignment based on active state
  let currentAlignment: AlignmentType = "left";
  if (formatState.isAlignCenter) currentAlignment = "center";
  else if (formatState.isAlignRight) currentAlignment = "right";
  else if (formatState.isAlignJustify) currentAlignment = "justify";
  // Default to left if none are active

  const currentOption = alignmentOptions.find(option => option.value === currentAlignment) || alignmentOptions[0];

  const handleAlignmentChange = (alignment: AlignmentType) => {
    editorActions.setTextAlign(alignment);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          disabled={disabled}
          className="h-8 w-8 p-0 transition-all hover:bg-accent"
          aria-label="Text alignment"
        >
          <currentOption.icon className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-48 p-1" align="start">
        {alignmentOptions.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => handleAlignmentChange(option.value as AlignmentType)}
            className={`flex items-center gap-2 cursor-pointer hover:bg-accent transition-colors py-2 px-2 min-h-[36px] rounded-sm ${
              currentAlignment === option.value ? "bg-accent" : ""
            }`}
          >
            <option.icon className="h-4 w-4" />
            <span className="text-sm">{option.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}