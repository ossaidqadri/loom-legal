import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface PromotionBannerProps {
  badge?: {
    text: string;
    variant?: "default" | "secondary" | "outline";
    className?: string;
  };
  title: string;
  description: string;
  primaryAction?: {
    text: string;
    onClick: () => void;
    className?: string;
  };
  secondaryAction?: {
    text: string;
    onClick: () => void;
    variant?: "outline" | "ghost" | "secondary";
    className?: string;
  };
  backgroundClass?: string;
  decorativeElement?: React.ReactNode;
  className?: string;
}

export function PromotionBanner({
  badge,
  title,
  description,
  primaryAction,
  secondaryAction,
  backgroundClass = "bg-gradient-to-r from-emerald-800 via-emerald-600 to-teal-600",
  decorativeElement,
  className = ""
}: PromotionBannerProps) {
  return (
    <section className={`mb-8 ${className}`}>
      <div
        className={`overflow-hidden rounded-3xl ${backgroundClass} p-6 text-white md:p-8`}
        style={{ opacity: 1 }}
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          {/* Left Side: Text & CTA */}
          <div className="space-y-4">
            {/* Badge */}
            {badge && (
              <Badge
                variant={badge.variant || "secondary"}
                className={badge.className || "bg-white/20 text-white hover:bg-white/30"}
              >
                {badge.text}
              </Badge>
            )}

            {/* Title */}
            <h2 className="text-2xl font-bold md:text-3xl">
              {title}
            </h2>

            {/* Description */}
            <p className="max-w-lg text-white/90">
              {description}
            </p>

            {/* CTA Buttons */}
            {(primaryAction || secondaryAction) && (
              <div className="flex flex-wrap gap-3">
                {primaryAction && (
                  <Button
                    size="lg"
                    onClick={primaryAction.onClick}
                    className={primaryAction.className || "rounded-2xl bg-white text-emerald-700 hover:bg-white/90"}
                  >
                    {primaryAction.text}
                  </Button>
                )}
                {secondaryAction && (
                  <Button
                    size="lg"
                    variant={secondaryAction.variant || "outline"}
                    onClick={secondaryAction.onClick}
                    className={secondaryAction.className || "border-white text-white bg-transparent hover:text-white"}
                  >
                    {secondaryAction.text}
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Right Side: Decorative Element */}
          {decorativeElement && (
            <div className="hidden lg:block">
              {decorativeElement}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}