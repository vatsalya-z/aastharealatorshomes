import Image from "next/image";
import {
  IconArrowRight,
  IconCheckCircle,
  IconShieldCheck,
} from "@/components/Icons";
import { BRAND_INFO } from "@/data/homepage";

const ABOUT_HIGHLIGHTS = [
  "RERA-verified residential listings across Noida, Greater Noida, Ghaziabad & Yamuna Expressway",
  "Rule-based 5-factor scoring across price, amenities, location, builder & ROI",
  "Side-by-side comparison of configurations, floor plans & metro connectivity",
  "Dedicated advisory from discovery through site visits and booking",
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="ca-reveal py-16 sm:py-20 lg:py-24 bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="reveal-up text-xs font-semibold tracking-[0.2em] text-accent uppercase">
            About Aastha Realators Homes
          </p>
          <div className="gold-accent-line reveal" aria-hidden="true" />
          <h2 className="reveal-up mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl" data-delay="100">
            Building Trust, Finding Your Perfect Home
          </h2>
          <p className="reveal-up mt-4 text-base text-muted-foreground sm:text-lg" data-delay="200">
            At Aastha Realators Homes, we believe finding the right property should be a transparent and rewarding experience. We help customers explore residential opportunities, understand property options and make confident real estate decisions.
          </p>
        </div>

        {/* Two-Column Content: Image Left, Text Right */}
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="reveal-left group relative overflow-hidden rounded-2xl border border-border bg-muted shadow-sm">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <Image
                src="/images/about-ncr-community.jpg"
                alt="Modern luxury residential township in Noida NCR with manicured gardens and contemporary towers"
                width={960}
                height={720}
                loading="lazy"
                className="reveal-image h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
              />
            </div>
          </div>

          <div className="reveal-right space-y-6 text-center lg:text-left">
            <div className="reveal-up inline-flex items-center justify-center gap-2 rounded-full border border-border bg-muted px-3.5 py-1.5 text-xs font-semibold text-primary" data-delay="60">
              <IconShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
              UP-RERA Registered: {BRAND_INFO.reraNumber}
            </div>

            <p className="reveal-up text-base leading-relaxed text-foreground/90 sm:text-lg" data-delay="120">
              {BRAND_INFO.footerDescription}
            </p>

            <p className="reveal-up text-sm leading-relaxed text-muted-foreground sm:text-base" data-delay="180">
              Whether you are buying a family home or evaluating long-term
              investment potential, Aastha Realators Homes replaces fragmented
              brochures with structured, apples-to-apples comparisons across 50+
              verified NCR projects.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-1 text-left">
              {ABOUT_HIGHLIGHTS.map((item, idx) => (
                <div
                  key={item}
                  className="reveal-up flex items-start gap-2.5 rounded-xl border border-border/80 bg-slate-50/80 p-3 sm:p-3.5 text-xs sm:text-sm shadow-2xs"
                  data-delay={`${240 + idx * 60}`}
                >
                  <IconCheckCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span className="text-foreground/90 leading-snug">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Centered CTA Below Content */}
        <div className="reveal-up mt-12 text-center" data-delay="200">
          <a
            href="#why-choose"
            className="btn-primary-navy inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-8 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-primary-hover"
          >
            Know More About Us
            <IconArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
