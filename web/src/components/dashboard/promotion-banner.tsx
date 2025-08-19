import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function PromotionBanner() {
  return (
    <section className="mb-8">
      <div
        className="overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-800 via-emerald-600 to-teal-600 p-6 text-white md:p-8"
        style={{ opacity: 1 }}
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          {/* Left Side: Text & CTA */}
          <div className="space-y-4">
            {/* Premium Badge */}
            <Badge
              variant="secondary"
              className="bg-white/20 text-white hover:bg-white/30"
            >
              Premium
            </Badge>

            {/* Title */}
            <h2 className="text-2xl font-bold md:text-3xl">
              Unlock Lexa Pro Features
            </h2>

            {/* Description */}
            <p className="max-w-lg text-white/90">
              Supercharge your legal workflow with AI analysis, unlimited templates, and priority support.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                className="rounded-2xl bg-white text-emerald-700 hover:bg-white/90"
              >
                Upgrade Plan
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white bg-transparent hover:text-white"
              >
                Take a Tour
              </Button>
            </div>
          </div>

          {/* Right Side: Decorative Rings (Only on Large Screens) */}
          <div className="hidden lg:block">
            <div
              className="relative h-40 w-40 animate-spin-slow"
              style={{ transform: "rotate(274deg)" }}
            >
              <div className="absolute inset-0 rounded-full bg-white/10 backdrop-blur-md"></div>
              <div className="absolute inset-4 rounded-full bg-white/20"></div>
              <div className="absolute inset-8 rounded-full bg-white/30"></div>
              <div className="absolute inset-12 rounded-full bg-white/40"></div>
              <div className="absolute inset-16 rounded-full bg-white/50"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}