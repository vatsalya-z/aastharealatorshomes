import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VisitUsSection } from "@/components/VisitUsSection";
import { PageHero } from "@/components/common/PageHero";
import {
  IconArrowRight,
  IconBarChart,
  IconCheckCircle,
  IconHeadset,
  IconShieldCheck,
  IconSparkles,
  IconTrendingUp,
} from "@/components/Icons";
import { BRAND_INFO, TRUST_STATS } from "@/data/homepage";
import { getAboutPageSchema } from "@/lib/seo/schema";
import { RelatedPages } from "@/components/seo/RelatedPages";

export const metadata: Metadata = {
  title: "About Us — RERA Registered Real Estate Advisory | Aastha Realators Homes",
  description:
    "Learn about Aastha Realators Homes (UP-RERA No: UPRERAAGT0000827072025). Certified residential advisors across Noida, Greater Noida & Yamuna Expressway.",
  keywords: [
    "About Aastha Realators Homes",
    "RERA registered property consultant Noida",
    "UPRERAAGT0000827072025",
    "trusted real estate advisors Greater Noida",
    "Delhi NCR property consultation firm",
    "Techzone 4 Greater Noida real estate",
  ],
  alternates: {
    canonical: "https://www.aastharealatorshomes.com/about",
  },
  openGraph: {
    title: "About Aastha Realators Homes | UP-RERA Registered Advisory",
    description:
      "Building Trust, Finding Your Perfect Home. Discover how Aastha Realators Homes brings transparency and verified advisory to NCR residential real estate.",
    url: "https://www.aastharealatorshomes.com/about",
    siteName: "Aastha Realators Homes",
    images: [
      {
        url: "/images/about-advisory-lounge-hdr.jpg",
        width: 1200,
        height: 800,
        alt: "Aastha Realators Homes Executive Real Estate Advisory Lounge and Architectural Consultation",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Us | Aastha Realators Homes",
    description: "UP-RERA registered residential real estate advisory across Delhi NCR.",
    images: ["/images/about-advisory-lounge-hdr.jpg"],
  },
};

const VALUES = [
  {
    title: "100% Verified Transparency",
    description:
      "Every project listed with us undergoes rigorous verification against UP-RERA records, builder delivery track records, and clear pricing schedules with no hidden surprises.",
    icon: IconShieldCheck,
  },
  {
    title: "Customer-First Advisory",
    description:
      "We operate as your dedicated property advisors, not aggressive salespeople. Our recommendations prioritize your lifestyle requirements, family needs, and long-term financial security.",
    icon: IconHeadset,
  },
  {
    title: "Data-Driven Comparison",
    description:
      "We replace fragmented brochures with structured, rule-based 5-factor scoring across price, amenities, location, builder reputation, and capital appreciation potential.",
    icon: IconBarChart,
  },
  {
    title: "Corridor Growth Expertise",
    description:
      "From Noida Expressway to Yamuna Expressway and Greater Noida, our hyper-local market intelligence helps you identify high-growth investment hotspots early.",
    icon: IconTrendingUp,
  },
];

const MILESTONES = [
  {
    year: "50+ Projects",
    title: "RERA-Verified Portfolio",
    description:
      "Carefully curated luxury apartments, golf residences, and family townships across prime NCR corridors.",
  },
  {
    year: "UP-RERA",
    title: "Registered Real Estate Agent",
    description: `Officially registered under UP-RERA Registration No: ${BRAND_INFO.reraNumber}, upholding highest regulatory standards.`,
  },
  {
    year: "2 Physical Hubs",
    title: "Accessible Local Offices",
    description:
      "Dedicated client consultation centers in Techzone 4 (Greater Noida West) and Sector 63 (Noida) for face-to-face advisory.",
  },
  {
    year: "5 Factors",
    title: "Objective Scoring Model",
    description:
      "Pioneered side-by-side comparative scoring to give buyers clear insight into price, amenities, connectivity, floor plan, and ROI.",
  },
];

const LEADERSHIP_COMMITMENTS = [
  "Zero brokerage bias: recommendations purely tailored to your criteria",
  "End-to-end support: from project discovery and site tours to allotment paperwork",
  "Direct channel partnerships with premier developers across Delhi NCR",
  "Continuous market tracking for possession timelines and resale appreciation",
];

export default function AboutPage() {
  const aboutSchema = getAboutPageSchema();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
      />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {/* Universal Split Hero Section - Exchanged with Compare Hero */}
        <PageHero
          id="about-hero"
          breadcrumbs={[{ name: "About Us", url: "/about" }]}
          eyebrow="SMART PROPERTY COMPARISON TOOL"
          titlePrefix="Compare Properties"
          titleHighlight="Side-by-Side"
          animatedWords={[
            "Compare Smarter",
            "Choose Better",
            "Evaluate Confidently",
            "Side-by-Side Analysis",
          ]}
          description="Select 2 or 3 residential projects to compare prices, floor plan configurations, RERA compliance, amenities and metro proximity side by side."
          primaryCta={{
            label: "Compare Properties",
            href: "/compare",
          }}
          secondaryCta={{
            label: "Explore Properties",
            href: "/properties",
          }}
          supportingLine="Objective 5-factor analysis for informed homebuying decisions"
          imageSrc="/images/compare-hero-hdr.jpg"
          imageAlt="Aastha Realators Homes Twin Tower Symmetrical Architecture for Side-by-Side Comparison"
          imagePriority={true}
        />

        {/* Stats Strip */}
        <section
          aria-label="Aastha Realators Homes by the Numbers"
          className="border-b border-border bg-bg py-10 sm:py-12"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-3 min-[480px]:gap-4 md:grid-cols-2 lg:grid-cols-4 md:gap-6 lg:gap-8">
              {TRUST_STATS.map((stat) => (
                <div
                  key={stat.id}
                  className="ca-card-border rounded-2xl border border-border/80 bg-white px-3.5 py-4 sm:px-5 sm:py-6 text-center shadow-xs"
                >
                  <p className="font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
                    {stat.prefix}
                    {stat.numericValue}
                    {stat.suffix}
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

        {/* Brand Mission & Story (White Section) */}
        <section className="bg-white py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
              <div className="reveal-left relative overflow-hidden rounded-3xl border border-border bg-muted shadow-lg group">
                <div className="aspect-[4/3] w-full relative">
                  <Image
                    src="/images/about-advisory-lounge-hdr.jpg"
                    alt="Aastha Realators Homes Executive Real Estate Advisory Lounge & Architectural Consultation Hub"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="reveal-image h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent pointer-events-none" />
                </div>
                {/* Floating Architectural Trust Badge */}
                <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between gap-2 rounded-2xl bg-white/95 backdrop-blur-md p-3.5 border border-white/40 shadow-md">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center shrink-0">
                      <IconShieldCheck className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 leading-tight">UP-RERA Certified Advisory</p>
                      <p className="text-[11px] text-slate-500 font-medium">License: {BRAND_INFO.reraNumber}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-accent px-2 py-0.5 rounded-full bg-accent/10 border border-accent/20">
                    Verified
                  </span>
                </div>
              </div>

              <div className="reveal-right space-y-6 text-center lg:text-left">
                <div>
                  <p className="reveal-up text-xs font-semibold tracking-[0.2em] text-accent uppercase">
                    Who We Are
                  </p>
                  <h2 className="reveal-up mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl" data-delay="100">
                    A Purpose-Driven Real Estate Advisory
                  </h2>
                </div>

                <p className="reveal-up text-base leading-relaxed text-foreground/90 sm:text-lg" data-delay="150">
                  Founded with a vision to eliminate ambiguity in residential property buying, <strong>Aastha Realators Homes</strong> is a premier property consultancy based in Delhi NCR.
                </p>

                <p className="reveal-up text-sm leading-relaxed text-muted-foreground sm:text-base" data-delay="200">
                  Buying a home is one of the most critical personal and financial decisions in a person’s life. We believe buyers deserve absolute clarity—accurate price benchmarks, actual construction progress, realistic metro transit times, and unvarnished builder evaluations.
                </p>

                <div className="reveal-up rounded-2xl border border-border bg-bg p-6 space-y-3 text-left" data-delay="250">
                  <h3 className="font-semibold text-foreground text-sm flex items-center gap-2">
                    <IconSparkles className="h-4 w-4 text-accent" />
                    Our Service Guarantee
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-foreground/85">
                    {LEADERSHIP_COMMITMENTS.map((commitment) => (
                      <div key={commitment} className="flex items-start gap-2.5">
                        <IconCheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                        <span>{commitment}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Values Section (Brand Secondary Tint) */}
        <section className="border-t border-border bg-bg py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="reveal-up text-xs font-semibold tracking-[0.2em] text-accent uppercase">
                Guiding Principles
              </p>
              <div className="gold-accent-line reveal" aria-hidden="true" />
              <h2 className="reveal-up mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl" data-delay="100">
                The Values That Define Aastha Realators Homes
              </h2>
              <p className="reveal-up mt-4 text-base text-muted-foreground sm:text-lg" data-delay="180">
                Every client interaction, property evaluation, and site inspection is guided by four uncompromising standards.
              </p>
            </div>

            <div className="card-grid-reveal mt-12 grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
              {VALUES.map((val) => {
                const Icon = val.icon;
                return (
                  <article
                    key={val.title}
                    className="card group"
                  >
                    <div className="card-icon-wrapper">
                      <div className="card-icon-box">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                    </div>
                    <div className="card-body">
                      <h3 className="card-title text-base">
                        {val.title}
                      </h3>
                      <p className="card-meta">
                        Guiding Principle
                      </p>
                      <div className="card-details">
                        <p className="card-info text-xs leading-relaxed">
                          {val.description}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Milestones / Credibility Pillars (White Section) */}
        <section className="border-t border-border bg-white py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="reveal-up text-xs font-semibold tracking-[0.2em] text-accent uppercase">
                Our Foundation
              </p>
              <div className="gold-accent-line reveal" aria-hidden="true" />
              <h2 className="reveal-up mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl" data-delay="100">
                Verified Credentials You Can Rely On
              </h2>
              <p className="reveal-up mt-4 text-base text-muted-foreground sm:text-lg" data-delay="180">
                Built on regulatory compliance, verified project partnerships, and accessible local advisory.
              </p>
            </div>

            <div className="card-grid-reveal mt-12 grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
              {MILESTONES.map((m) => (
                <div
                  key={m.title}
                  className="card group"
                >
                  <div className="card-body">
                    <span className="card-badge relative top-auto left-auto mb-2 self-center">
                      {m.year}
                    </span>
                    <h3 className="card-title text-base mt-2">
                      {m.title}
                    </h3>
                    <p className="card-meta">
                      Aastha Realators Credential
                    </p>
                    <div className="card-details">
                      <p className="card-info text-xs leading-relaxed">
                        {m.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Visit Us & Direct Coordinates Section */}
        <VisitUsSection
          id="visit-us"
          badge="VISIT US & IN-PERSON ADVISORY"
          title="Our Physical Consultation Hubs & Direct Desk"
          subtitle="Meet our RERA-registered property advisors in person for one-on-one portfolio reviews, project comparisons, or scheduled site tours with complimentary cab assistance."
        />

        {/* Connected Resources & Advisory Guides (SEO Silo Architecture) */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <RelatedPages
            title="Explore Related Real Estate Intelligence & Advisory"
            subtitle="Navigate verified project listings, corridor growth forecasts, and official UP-RERA validation procedures:"
            items={[
              {
                title: "How to Verify UP-RERA Project Compliance",
                description: "A step-by-step portal tutorial to cross-check promoter registration, sanctioned maps, and escrow accounts.",
                href: "/blog/step-by-step-guide-verify-up-rera-property",
                badge: "Regulatory Guide",
              },
              {
                title: "Delhi NCR High-Growth Investment Corridors",
                description: "Explore micro-market price benchmarks and infrastructure connectivity across Noida, Greater Noida & Yamuna Expressway.",
                href: "/locations",
                badge: "Location Guide",
              },
              {
                title: "Multi-Property Side-by-Side Comparator",
                description: "Compare layout efficiencies, amenities, carpet area rates, and builder track records across 54+ verified projects.",
                href: "/compare",
                badge: "Decision Tool",
              },
            ]}
          />
        </section>

        {/* Final CTA Strip with Premium Luxury Lounge Background */}
        <section className="relative overflow-hidden py-20 sm:py-24 lg:py-28 text-white min-h-[520px] flex items-center justify-center">
          {/* Background Image with Cinematic Depth */}
          <div className="absolute inset-0">
            <Image
              src="/images/about-cta-luxury-bg.jpg"
              alt="Aastha Realators Homes Delhi NCR Luxury Advisory Penthouse Lounge & Smart Property Comparison Hub"
              fill
              sizes="100vw"
              className="ca-hdr-image object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0F2A4A]/60 via-[#071628]/40 to-[#0F2A4A]/80" />
          </div>

          {/* Centered Heading Content - Transparent Background */}
          <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <span className="inline-block rounded-full border border-white/30 bg-black/40 px-4 py-1.5 text-xs font-semibold tracking-widest text-accent uppercase backdrop-blur-sm shadow-xs">
              ✦ Smart Property Comparison Platform
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)] sm:text-4xl lg:text-5xl">
              Compare Side-by-Side &amp; Choose with Absolute Clarity
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)] sm:text-lg">
              Evaluate premier residential developments across Delhi NCR on 5 objective pillars: pricing benchmarks, UP-RERA compliance, layout efficiency, builder delivery records, and capital appreciation trends.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/compare"
                className="btn-accent-gold btn-shine inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 sm:w-auto"
              >
                Compare Properties Now
                <IconArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/#contact"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-white/60 bg-black/40 px-8 py-3.5 text-sm font-semibold text-white backdrop-blur-md shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/60 sm:w-auto"
              >
                Schedule Free Advisory
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
