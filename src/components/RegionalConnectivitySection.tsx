"use client";

import Link from "next/link";
import {
  IconArrowRight,
  IconBarChart,
  IconCompare,
  IconHeadset,
  IconShieldCheck,
  IconTrendingUp,
} from "@/components/Icons";

const CORE_ADVANTAGES = [
  {
    icon: IconShieldCheck,
    title: "Trusted Property Guidance",
    description:
      "Vetted residential projects with clear RERA compliance, developer credibility, and authentic specifications.",
  },
  {
    icon: IconCompare,
    title: "Carefully Selected Properties",
    description:
      "Handpicked homes in prime NCR corridors chosen for quality construction, livability, and capital growth.",
  },
  {
    icon: IconBarChart,
    title: "Transparent Information",
    description:
      "Clear visibility into pricing, sq. ft. ranges, unit configurations, possession dates, and metro proximity.",
  },
  {
    icon: IconHeadset,
    title: "Customer-Focused Assistance",
    description:
      "Personalized real estate consultation from initial inquiry and project visits through final documentation.",
  },
  {
    icon: IconTrendingUp,
    title: "Smarter Property Decisions",
    description:
      "Data-backed evaluation across key growth corridors ensures you choose the ideal property with confidence.",
  },
];

export function RegionalConnectivitySection() {
  return (
    <section
      id="why-choose"
      aria-label="The Aastha Realators Homes Advantage"
      className="ca-reveal border-t border-border bg-bg py-16 sm:py-20 lg:py-24 scroll-mt-20"
    >
      <div id="advantages" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center space-y-3 mb-12 sm:mb-16">
          <p className="reveal-up inline-block text-xs font-semibold tracking-[0.2em] text-accent uppercase">
            THE AASTHA REALATORS HOMES ADVANTAGE
          </p>
          <div className="gold-accent-line reveal" aria-hidden="true" />
          <h2 className="reveal-up text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl" data-delay="100">
            Why Choose Aastha Realators Homes?
          </h2>

          <p className="reveal-up text-sm sm:text-base text-muted-foreground font-light max-w-2xl mx-auto leading-relaxed" data-delay="180">
            Dedicated to helping you navigate NCR real estate with verified property guidance, transparent insights, and customer-first advisory.
          </p>
        </div>

        {/* 5 Core Advantage Cards Grid */}
        <div className="card-grid-reveal grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5 min-[480px]:gap-4 md:gap-6">
          {CORE_ADVANTAGES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="card group"
              >
                <div className="card-icon-wrapper">
                  <div className="card-icon-box">
                    <Icon className="h-6 w-6" />
                  </div>
                </div>

                <div className="card-body">
                  <h3 className="card-title text-base line-clamp-2">
                    {item.title}
                  </h3>

                  <p className="card-meta">
                    UP-RERA Verified
                  </p>

                  <div className="card-details">
                    <p className="card-info text-xs leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-auto pt-4 flex justify-center w-full">
                    <Link
                      href="/about"
                      className="card-btn btn-shine w-full max-w-[160px] text-xs py-2 text-white"
                    >
                      <span>Learn More</span>
                      <IconArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA Button */}
        <div className="reveal-up mt-10 sm:mt-12 text-center" data-delay="200">
          <Link
            href="/properties"
            className="btn-accent-gold btn-shine inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold text-white shadow-xs active:scale-97"
          >
            <span>Discover Our Advantages</span>
            <IconArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

// Alias export for consistency
export const AdvantageSection = RegionalConnectivitySection;
