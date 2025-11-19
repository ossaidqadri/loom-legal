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
  const welcomeText = displayName ? `Welcome back, ${displayName}` : "Welcome to Lexa";

  return (
    <div
      ref={ref}
      className="w-full relative rounded-lg overflow-hidden border border-border"
    >
      <div className="z-20 p-4 sm:p-6 md:p-8 rounded-lg top-0 left-0">
        <h2 className="text-2xl sm:text-3xl md:text-4xl mb-3 sm:mb-4 font-medium text-black">
          {welcomeText}
          {/* <GradientText
            text={welcomeText}
            gradient="linear-gradient(90deg, #064e3b 0%, #0c4a6e 30%, #0891b2 50%, #0c4a6e 70%, #064e3b 100%)"
          /> */}
        </h2>
        <p className="text-foreground max-w-lg leading-relaxed">
          Lexa redefines legal aid in Pakistan with 24/7 AI support for experts
          and students.
        </p>
        <div className="mt-6">
          <Button>
            <span>About Lexa</span>
            <ArrowUpRight />
          </Button>
        </div>
      </div>
      <div>
        {/* Ethereal background blur effects */}
        <div className="pointer-events-none absolute inset-0 z-1">
          <figure className="absolute top-0 left-1/2 w-full h-full -translate-x-1/2 rounded-full bg-teal-800/80 blur-[120px]" />
        </div>

        {/* Accent blur for depth */}
        <figure className="pointer-events-none absolute left-[5%] top-[20%] z-1 aspect-square w-[200px] rounded-full bg-cyan-800/70 dark:bg-cyan-600/55 blur-[100px]" />
        <figure className="pointer-events-none absolute right-[5%] bottom-[20%] z-1 aspect-square w-[180px] rounded-full bg-teal-700/85 dark:bg-teal-900/70 blur-[80px]" />
      </div>
    </div>
  );
}