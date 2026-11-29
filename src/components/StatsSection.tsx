"use client";

import { useEffect, useRef, useState } from "react";
import { TRUST_STATS } from "@/data/homepage";

function AnimatedNumber({
  target,
  prefix = "",
  suffix = "",
}: {
  target: number;
  prefix?: string;
  suffix?: string;
}) {
  const [display, setDisplay] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || hasAnimated) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      requestAnimationFrame(() => setDisplay(target));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        setHasAnimated(true);
        observer.disconnect();

        const duration = 1500;
        const start = performance.now();
        const tick = (now: number) => {
          const elapsed = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - elapsed, 3);
          setDisplay(Math.round(eased * target));
          if (elapsed < 1) {
            requestAnimationFrame(tick);
          } else {
            setDisplay(target);
          }
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasAnimated, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

export function StatsSection() {
  return (
    <section
      id="stats"
      aria-label="Platform Trust Metrics"
      className="relative z-20 border-b border-border bg-bg py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="card-grid-reveal grid grid-cols-2 gap-3 min-[480px]:gap-4 md:grid-cols-2 lg:grid-cols-4 md:gap-6 lg:gap-8">
          {TRUST_STATS.map((stat) => (
            <div
              key={stat.id}
              className="card px-3.5 py-4 sm:px-5 sm:py-6 text-center"
            >
              <p className="font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
                <AnimatedNumber
                  target={stat.numericValue}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                />
              </p>
              <p className="mt-2 text-sm font-semibold text-foreground sm:text-base">
                {stat.label}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {stat.sublabel}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
