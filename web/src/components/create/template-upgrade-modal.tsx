"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { TemplateTier, UserPlan } from "@shared-types/api/templates";
import { Check } from "lucide-react";

interface TemplateUpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templateName: string;
  requiredTier: TemplateTier;
  currentPlan: UserPlan;
}

export function TemplateUpgradeModal({
  open,
  onOpenChange,
  templateName,
  requiredTier,
  currentPlan,
}: TemplateUpgradeModalProps) {
  const [isNavigating, setIsNavigating] = useState(false);

  const handleUpgrade = () => {
    setIsNavigating(true);
    window.location.href = `/upgrade?plan=${requiredTier}`;
  };

  const tierFeatures: Record<TemplateTier, string[]> = {
    free: [
      "10 free templates",
      "Basic document creation",
      "Personal use only",
      "Limited templates",
    ],
    pro: [
      "100+ premium templates",
      "Advanced document features",
      "Team collaboration (up to 5 users)",
      "Advanced analytics",
      "Priority support",
    ],
    enterprise: [
      "Unlimited templates",
      "All Pro features",
      "Unlimited team members",
      "Custom workflows",
      "Dedicated support",
      "SSO & advanced security",
    ],
  };

  const pricing: Record<TemplateTier, { price: string; period: string }> = {
    free: { price: "Free", period: "Forever" },
    pro: { price: "$9.99", period: "per month" },
    enterprise: { price: "Custom", period: "Contact sales" },
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-[600px] max-h-[80vh] lg:max-h-[90vh] bg-background flex flex-col p-0">
        <DialogHeader className="px-4 sm:px-6 pt-4 sm:pt-6 pb-2 sm:pb-4 space-y-2">
          <DialogTitle className="text-xl sm:text-2xl break-words">Upgrade Required</DialogTitle>
          <DialogDescription className="text-sm sm:text-base break-words">
            The template "{templateName}" requires a {requiredTier.toUpperCase()}{" "}
            plan. Upgrade to access premium templates and features.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 sm:space-y-6 px-4 sm:px-6 pt-0 pb-4 sm:pb-6 max-h-[50vh] lg:max-h-[calc(100%-220px)] overflow-y-auto lg:overflow-y-visible flex-1">
          {/* Current vs Required Plan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
            <Card className="p-3 sm:p-4 bg-muted">
              <p className="text-xs sm:text-xs font-semibold text-muted-foreground mb-1">
                Your Plan
              </p>
              <p className="text-base sm:text-lg font-bold capitalize">{currentPlan}</p>
            </Card>
            <Card className="p-3 sm:p-4 border-primary/50 bg-primary/5">
              <p className="text-xs sm:text-xs font-semibold text-primary mb-1">
                Required Plan
              </p>
              <p className="text-base sm:text-lg font-bold capitalize text-primary">
                {requiredTier}
              </p>
            </Card>
          </div>

          {/* Pricing Cards */}
          <div className="space-y-2 sm:space-y-3">
            <p className="text-sm font-semibold">Plan Comparison</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              {/* Pro Plan */}
              <Card className="p-3 sm:p-4 border-primary/50">
                <div className="space-y-2 sm:space-y-3">
                  <div>
                    <p className="font-semibold text-sm sm:text-base">Pro</p>
                    <p className="text-xl sm:text-2xl font-bold">
                      {pricing.pro.price}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {pricing.pro.period}
                    </p>
                  </div>
                  <ul className="space-y-1.5 sm:space-y-2">
                    {tierFeatures.pro.slice(0, 3).map((feature, i) => (
                      <li key={i} className="flex items-start gap-1.5 sm:gap-2 text-xs sm:text-sm">
                        <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>

              {/* Enterprise Plan */}
              <Card className="p-3 sm:p-4 border-primary/50 bg-primary/5">
                <div className="space-y-2 sm:space-y-3">
                  <div>
                    <p className="font-semibold text-sm sm:text-base">Enterprise</p>
                    <p className="text-xl sm:text-2xl font-bold">
                      {pricing.enterprise.price}
                    </p>
                    <p className="text-xs sm:text-xs text-primary">
                      {pricing.enterprise.period}
                    </p>
                  </div>
                  <ul className="space-y-1.5 sm:space-y-2">
                    {tierFeatures.enterprise.slice(0, 3).map((feature, i) => (
                      <li key={i} className="flex items-start gap-1.5 sm:gap-2 text-xs sm:text-sm">
                        <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            </div>
          </div>

          {/* Info Box */}
          <div className="rounded-lg bg-amber-50 dark:bg-amber-900/10 p-2.5 sm:p-3 border border-amber-200 dark:border-amber-800">
            <p className="text-xs sm:text-xs text-amber-900 dark:text-amber-200 break-words">
              <strong>Premium templates</strong> are only available to Pro and
              Enterprise members. Upgrade your account to unlock all features.
            </p>
          </div>
        </div>

        <DialogFooter className="px-4 sm:px-6 py-3 sm:py-4 gap-2 flex-col-reverse sm:flex-row">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={isNavigating}
            className="h-9 text-sm"
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpgrade}
            disabled={isNavigating}
            className="gap-2 h-9 text-sm"
          >
            {isNavigating ? "Redirecting..." : `Upgrade to ${requiredTier.toUpperCase()}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
