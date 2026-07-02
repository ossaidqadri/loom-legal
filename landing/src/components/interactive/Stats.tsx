import { useEffect, useRef } from "react";
import { useInView, useMotionValue, useSpring } from "motion/react";

const stats = [
  { number: 500, suffix: "K+", label: "Judgements & Legal Papers", decimals: 0 },
  { number: 15, suffix: "+", label: "Legal Partnerships", decimals: 0 },
  { number: 7.5, suffix: "K", label: "Users.", decimals: 1 },
];

function Counter({
  value,
  suffix = "",
  decimals = 0,
}: {
  value: number;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: false, margin: "-50px" });
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, {
    damping: 30,
    stiffness: 100,
    duration: 2
  });

  useEffect(() => {
    if (inView) {
      motionValue.set(value);
    } else {
      motionValue.set(0);
    }
  }, [inView, value, motionValue]);

  useEffect(() => {
    return springValue.on("change", (latest) => {
      if (ref.current) {
        const formattedNumber = latest.toFixed(decimals);
        ref.current.textContent = formattedNumber + suffix;
      }
    });
  }, [springValue, decimals, suffix]);

  return <span ref={ref} className="tabular-nums" />;
}

export default function Stats() {
  return (
    <section className="section-spacing bg-background">
      <div className="container-wide">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 md:gap-12">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <h3 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-2 sm:mb-3 md:mb-4">
                <Counter
                  value={stat.number}
                  suffix={stat.suffix}
                  decimals={stat.decimals}
                />
              </h3>
              <p className="text-xs sm:text-sm md:text-base lg:text-lg text-muted-foreground">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
