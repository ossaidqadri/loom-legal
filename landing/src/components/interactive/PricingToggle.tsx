import { useState } from 'react';

interface PricingToggleProps {
  onToggle?: (isYearly: boolean) => void;
}

export function PricingToggle({ onToggle }: PricingToggleProps) {
  const [isYearly, setIsYearly] = useState(false);

  const handleToggle = () => {
    const newValue = !isYearly;
    setIsYearly(newValue);
    onToggle?.(newValue);
  };

  return (
    <div className="flex items-center gap-4 justify-center">
      <button
        type="button"
        className={`text-sm font-medium transition-colors ${
          !isYearly ? 'text-foreground' : 'text-muted-foreground'
        }`}
        onClick={() => {
          if (isYearly) handleToggle();
        }}
      >
        Monthly
      </button>

      <button
        type="button"
        onClick={handleToggle}
        className="relative inline-flex h-7 w-14 items-center rounded-full bg-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        role="switch"
        aria-checked={isYearly}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
            isYearly ? 'translate-x-8' : 'translate-x-1'
          }`}
        />
      </button>

      <button
        type="button"
        className={`text-sm font-medium transition-colors ${
          isYearly ? 'text-foreground' : 'text-muted-foreground'
        }`}
        onClick={() => {
          if (!isYearly) handleToggle();
        }}
      >
        Yearly <span className="text-success">20% off</span>
      </button>
    </div>
  );
}
