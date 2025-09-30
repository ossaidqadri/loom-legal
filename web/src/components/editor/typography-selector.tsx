'use client';
import { useStore } from '@nanostores/react';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { editorFormatState, editorActions } from '@/state/editor';

const typographyOptions = [
  { value: 'normal', label: 'Normal text', action: 'clearHeadings' },
  { value: 'title', label: 'Title', action: 'setTitle' },
  { value: 'heading1', label: 'Heading 1', action: 'toggleHeading1' },
  { value: 'heading2', label: 'Heading 2', action: 'toggleHeading2' },
  { value: 'subtitle', label: 'Subtitle', action: 'setSubtitle' },
];

export function TypographySelector({ disabled = false }: { disabled?: boolean }) {
  const formatState = useStore(editorFormatState);

  const getCurrentTypography = (): string => {
    if (formatState.isHeading1) return 'heading1';
    if (formatState.isHeading2) return 'heading2';
    return 'normal';
  };

  const handleTypographyChange = (value: string) => {
    const option = typographyOptions.find(opt => opt.value === value);
    if (!option) return;

    // Always clear current heading state first
    if (formatState.isHeading1) {
      editorActions.toggleHeading1();
    }
    if (formatState.isHeading2) {
      editorActions.toggleHeading2();
    }

    // Then apply the new style
    switch (option.action) {
      case 'clearHeadings':
        // Already cleared above, now we're in paragraph
        break;
      case 'toggleHeading1':
      case 'setTitle':
        // Wait a moment for the clear to process, then set H1
        setTimeout(() => {
          editorActions.toggleHeading1();
        }, 10);
        break;
      case 'toggleHeading2':  
      case 'setSubtitle':
        // Wait a moment for the clear to process, then set H2
        setTimeout(() => {
          editorActions.toggleHeading2();
        }, 10);
        break;
    }
  };

  const getCurrentLabel = (): string => {
    const current = typographyOptions.find(opt => opt.value === getCurrentTypography());
    return current ? current.label : 'Normal text';
  };

  return (
    <Select value={getCurrentTypography()} onValueChange={handleTypographyChange} disabled={disabled}>
      <SelectTrigger className="w-28 sm:w-40 h-7 sm:h-8 text-xs sm:text-sm border-input bg-background hover:bg-muted/50 transition-colors" disabled={disabled}>
        <SelectValue>
          <span className="truncate">{getCurrentLabel()}</span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="min-w-[180px] sm:min-w-[200px]">
        {typographyOptions.map((option) => (
          <SelectItem 
            key={option.value} 
            value={option.value}
            className="cursor-pointer hover:bg-accent transition-colors py-2 sm:py-3 min-h-[36px] sm:min-h-[40px] flex items-center"
          >
            <span 
              className={
                option.value === 'title' ? 'text-lg sm:text-xl font-bold leading-none' :
                option.value === 'heading1' ? 'text-base sm:text-lg font-semibold leading-none' :
                option.value === 'heading2' ? 'text-sm sm:text-base font-semibold leading-none' :
                option.value === 'subtitle' ? 'text-sm sm:text-base font-medium text-muted-foreground leading-none' :
                'text-xs sm:text-sm leading-none'
              }
            >
              {option.label}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}