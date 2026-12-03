"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  IconArrowRight,
  IconCheckCircle,
} from "@/components/Icons";
import { BRAND_INFO } from "@/data/homepage";

const OWNER_FACTORS = [
  {
    title: "Zero-Brokerage Objective Advisory",
    description:
      "Transparent, buyer-first consultation with direct developer pricing and zero hidden charges from discovery to booking.",
  },
  {
    title: "Data-Backed Side-by-Side Comparison",
    description:
      "Evaluate carpet area efficiency, price per sq. ft., floor plans, amenities, and metro connectivity apples-to-apples.",
  },
  {
    title: "54+ Prime Delhi NCR Projects",
    description:
      "Curated residential options across Noida Expressway, Greater Noida East & West, Yamuna Expressway, and Ghaziabad.",
  },
  {
    title: "End-to-End Site Visit Assistance",
    description:
      "Complimentary cab-assisted project tours, verified price sheets, and complete documentation support.",
  },
];

export function OwnerSection() {
  const [isScaled, setIsScaled] = useState(false);

  return (
    <section
      id="owner"
      aria-label="Owner"
      className="ca-reveal border-b border-border bg-white py-14 sm:py-18 lg:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="reveal-up text-xs font-semibold tracking-[0.2em] text-accent uppercase">
            Leadership &amp; Vision
          </p>
          <div className="gold-accent-line reveal" aria-hidden="true" />
          <h2
            className="reveal-up mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            data-delay="100"
          >
            Founder &amp; Managing Director
          </h2>
        </div>

        {/* Two-Column Layout: Left Photo, Right Factors */}
        <div className="mt-10 sm:mt-12 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Div: Owner Photo */}
          <div className="reveal-left lg:col-span-5">
            <button
              type="button"
              onClick={() => setIsScaled((prev) => !prev)}
              aria-pressed={isScaled}
              aria-label={isScaled ? "Reset owner photo zoom" : "Zoom in owner photo"}
              className={`btn-unstyled group relative mx-auto block w-full max-w-md overflow-hidden rounded-2xl border border-border bg-muted shadow-md ${
                isScaled ? "cursor-zoom-out" : "cursor-zoom-in"
              }`}
            >
              <div className="aspect-[4/5] w-full overflow-hidden">
                <Image
                  src="/images/aastha_mam_image.png"
                  alt="Owner of Aastha Realators Homes"
                  width={800}
                  height={1000}
                  sizes="(max-width: 1024px) 90vw, 420px"
                  className={`reveal-image h-full w-full object-cover object-top transition-transform duration-300 ${
                    isScaled
                      ? "scale-125"
                      : "motion-safe:group-hover:scale-105"
                  }`}
                />
              </div>
            </button>
          </div>

          {/* Right Div: Key Factors */}
          <div className="reveal-right lg:col-span-7 space-y-5">
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              {BRAND_INFO.footerDescription}
            </p>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-1">
              {OWNER_FACTORS.map((factor, idx) => (
                <div
                  key={factor.title}
                  className="reveal-up flex items-start gap-2 sm:gap-3 rounded-xl border border-border/80 bg-slate-50/80 p-3 sm:p-3.5 shadow-2xs"
                  data-delay={`${120 + idx * 60}`}
                >
                  <IconCheckCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-foreground">
                      {factor.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      {factor.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/properties"
                className="btn-primary-navy inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-primary-hover"
              >
                Explore Verified Properties
                <IconArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#contact"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-white px-6 py-2.5 text-sm font-semibold text-primary transition-colors hover:border-accent hover:text-accent-hover"
              >
                Schedule Consultation
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
