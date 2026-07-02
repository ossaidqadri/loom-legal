"use client";

import { useRef } from "react";
import { useStore } from "@nanostores/react";
import { GradientText } from "@/components/ui/shadcn-io/gradient-text";
import { $auth } from "@/state/auth";
import { Button } from "../ui/button";
import { ArrowUpRight } from "lucide-react";

export function Banner() {
  const ref = useRef<HTMLDivElement | null>(null);
  const authState = useStore($auth);

  const displayName = authState.user?.displayName;
  const welcomeText = displayName
    ? `Welcome back, ${displayName}`
    : "Welcome to Loom Legal";

  return (
    <div
      ref={ref}
      className="w-full relative rounded-lg overflow-hidden border border-emerald-900/30"
    >
      <div className="z-20 p-4 sm:p-6 md:p-8 rounded-lg top-0 left-0 relative">
        <h2 className="text-2xl sm:text-3xl md:text-4xl mb-3 sm:mb-4 font-medium text-white">
          {welcomeText}
        </h2>
        <p className="text-white/90 max-w-lg leading-relaxed">
          Loom Legal modernizes legal support in Pakistan by providing continuous AI-driven assistance for experts and students.</p>
        <div className="mt-6">
          <Button
            variant="ghost"
            className="glass-button-primitive backdrop-blur-sm border gap-2 bg-white/15 text-white hover:bg-white/25 hover:text-white"
            onClick={() => window.open('https://app.loom.legal', '_blank')}
          >
            About Loom Legal
            <ArrowUpRight />
          </Button>
        </div>
      </div>
      <div>
        {/* Animated gradient background */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary to-teal-950" />
          <figure
            className="absolute top-0 left-1/2 w-full h-full -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-800/60 to-teal-800/60 blur-[120px] animate-spin"
            style={{ animationDuration: "20s" }}
          />
        </div>

        {/* Accent blur for depth */}
        <figure
          className="pointer-events-none absolute left-[5%] top-[20%] z-1 aspect-square w-[200px] rounded-full bg-primary/50 blur-[100px] animate-pulse"
          style={{ animationDuration: "8s" }}
        />
        <figure
          className="pointer-events-none absolute right-[5%] bottom-[20%] z-1 aspect-square w-[180px] rounded-full bg-teal-700/50 blur-[80px] animate-pulse"
          style={{ animationDuration: "10s" }}
        />
      </div>
    </div>
  );
}
