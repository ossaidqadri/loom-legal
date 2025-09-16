import { forwardRef } from 'react';
import { icons, type LucideIcon as LucideIconType } from 'lucide-react';
import { cn } from '@/lib/utils';

// Icon mapping for custom names to Lucide icons
const iconMapping = {
  document: 'FileText',
  form: 'Clipboard', 
  translation: 'Globe',
  security: 'Shield',
  voice: 'Mic',
  library: 'Book',
  compliance: 'CheckCircle'
} as const;

type CustomIconName = keyof typeof iconMapping;
type LucideIconName = keyof typeof icons;

interface LucideIconProps extends React.SVGProps<SVGSVGElement> {
  name: CustomIconName | LucideIconName;
  size?: number;
}

const LucideIcon = forwardRef<SVGSVGElement, LucideIconProps>(
  ({ name, size = 24, className, ...props }, ref) => {
    // Check if it's a custom mapped name
    const mappedName = name in iconMapping ? iconMapping[name as CustomIconName] : name;
    const IconComponent = icons[mappedName as LucideIconName] as LucideIconType;

    if (!IconComponent) {
      console.warn(`Icon "${name}" (mapped to "${mappedName}") not found in lucide-react`);
      return null;
    }

    return (
      <IconComponent
        ref={ref}
        size={size}
        className={cn('inline-block', className)}
        {...props}
      />
    );
  }
);

LucideIcon.displayName = 'LucideIcon';

export { LucideIcon };
export type { LucideIconProps };