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
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Upgrade Required</DialogTitle>
          <DialogDescription>
            The template "{templateName}" requires a {requiredTier.toUpperCase()}{" "}
            plan. Upgrade to access premium templates and features.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Current vs Required Plan */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4 bg-muted">
              <p className="text-xs font-semibold text-muted-foreground mb-1">
                Your Plan
              </p>
              <p className="text-lg font-bold capitalize">{currentPlan}</p>
            </Card>
            <Card className="p-4 border-primary/50 bg-primary/5">
              <p className="text-xs font-semibold text-primary mb-1">
                Required Plan
              </p>
              <p className="text-lg font-bold capitalize text-primary">
                {requiredTier}
              </p>
            </Card>
          </div>

          {/* Pricing Cards */}
          <div className="space-y-3">
            <p className="text-sm font-semibold">Plan Comparison</p>
            <div className="grid grid-cols-2 gap-3">
              {/* Pro Plan */}
              <Card className="p-4 border-primary/50">
                <div className="space-y-3">
                  <div>
                    <p className="font-semibold">Pro</p>
                    <p className="text-2xl font-bold">
                      {pricing.pro.price}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {pricing.pro.period}
                    </p>
                  </div>
                  <ul className="space-y-2">
                    {tierFeatures.pro.slice(0, 3).map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>

              {/* Enterprise Plan */}
              <Card className="p-4 border-primary/50 bg-primary/5">
                <div className="space-y-3">
                  <div>
                    <p className="font-semibold">Enterprise</p>
                    <p className="text-2xl font-bold">
                      {pricing.enterprise.price}
                    </p>
                    <p className="text-xs text-primary">
                      {pricing.enterprise.period}
                    </p>
                  </div>
                  <ul className="space-y-2">
                    {tierFeatures.enterprise.slice(0, 3).map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            </div>
          </div>

          {/* Info Box */}
          <div className="rounded-lg bg-amber-50 dark:bg-amber-900/10 p-3 border border-amber-200 dark:border-amber-800">
            <p className="text-xs text-amber-900 dark:text-amber-200">
              <strong>Premium templates</strong> are only available to Pro and
              Enterprise members. Upgrade your account to unlock all features.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={isNavigating}
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpgrade}
            disabled={isNavigating}
            className="gap-2"
          >
            {isNavigating ? "Redirecting..." : `Upgrade to ${requiredTier.toUpperCase()}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
