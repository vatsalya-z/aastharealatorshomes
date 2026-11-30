import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHero } from "@/components/common/PageHero";
import { getAllLocations, getPropertiesForLocation } from "@/data/locations";
import {
  IconArrowRight,
  IconBuilding,
  IconMapPin,
  IconShieldCheck,
  IconTrain,
  IconPlane,
  IconPhone,
  IconWhatsApp,
} from "@/components/Icons";
import { BRAND_INFO } from "@/data/homepage";

export const metadata: Metadata = {
  title: "Prime Residential Locations & Corridors in Delhi NCR | Aastha Realators Homes",
  description:
    "Explore verified properties across top Delhi NCR corridors: Noida Expressway, Greater Noida (East & West), Yamuna Expressway & Ghaziabad NH-24. Pricing, UP-RERA checks & site visits.",
  keywords: [
    "NCR Real Estate Locations",
    "Properties in Noida Expressway",
    "Flats in Greater Noida East",
    "Apartments in Greater Noida West",
    "Yamuna Expressway Jewar Airport Flats",
    "NH-24 Ghaziabad Residential Projects",
    "Aastha Realators Homes locations",
  ],
  alternates: {
    canonical: "https://www.aastharealatorshomes.com/locations",
  },
  openGraph: {
    title: "Prime Residential Locations & Corridors in Delhi NCR | Aastha Realators Homes",
    description:
      "Explore verified properties across top Delhi NCR corridors: Noida Expressway, Greater Noida, Yamuna Expressway & Ghaziabad. UP-RERA verified developments.",
    url: "https://www.aastharealatorshomes.com/locations",
    siteName: "Aastha Realators Homes",
    images: [
      {
        url: "/images/hero-ncr-skyline.jpg",
        width: 1200,
        height: 630,
        alt: "Delhi NCR Real Estate Corridors - Aastha Realators Homes",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Prime Residential Locations in Delhi NCR | Aastha Realators Homes",
    description:
      "Explore verified properties across top Delhi NCR corridors: Noida Expressway, Greater Noida, Yamuna Expressway & Ghaziabad.",
    images: ["/images/hero-ncr-skyline.jpg"],
  },
};

export default function LocationsHubPage() {
  const locations = getAllLocations();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://www.aastharealatorshomes.com/locations/#webpage",
        url: "https://www.aastharealatorshomes.com/locations",
        name: "Prime Residential Locations & Corridors in Delhi NCR | Aastha Realators Homes",
        description:
          "Explore verified properties across top Delhi NCR corridors: Noida Expressway, Greater Noida (East & West), Yamuna Expressway & Ghaziabad NH-24.",
        isPartOf: {
          "@type": "WebSite",
          "@id": "https://www.aastharealatorshomes.com/#website",
          name: "Aastha Realators Homes",
          url: "https://www.aastharealatorshomes.com",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://www.aastharealatorshomes.com",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Locations",
            item: "https://www.aastharealatorshomes.com/locations",
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col justify-between">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="flex-1">
        {/* Page Hero - Dark Luxury Theme matching Homepage Hero */}
        <PageHero
          imageOnMobile
          breadcrumbs={[
            { name: "Locations", url: "/locations" },
          ]}
          eyebrow="VERIFIED NCR RESIDENTIAL CORRIDORS"
          titlePrefix="Explore Properties Across"
          titleHighlight="Prime NCR Corridors"
          animatedWords={[
            "Noida Expressway",
            "Greater Noida (East & West)",
            "Yamuna Expressway & Jewar",
            "Ghaziabad (NH-24)",
            "Sector 150 Sports City",
          ]}
          description="Discover master-planned residential corridors across Delhi NCR. Compare micro-market infrastructure, connectivity timelines, starting prices, and UP-RERA registered projects."
          imageSrc="/images/hero-ncr-skyline.jpg"
          imageAlt="Delhi NCR Real Estate Corridors Skyline"
          imagePriority
          floatCard={{
            title: "5 Prime Corridors",
            subtitle: "100+ UP-RERA Verified Projects",
          }}
          supportingLine="UP-RERA Certified Advisory • 100% Zero Brokerage • Direct Developer Site Visits"
          primaryCta={{
            label: "Explore Corridors",
            href: "#corridors-grid",
          }}
          secondaryCta={{
            label: "Compare Corridors",
            href: "/compare",
          }}
        />

        {/* Corridor Cards Grid Section */}
        <section id="corridors-grid" className="bg-white py-12 md:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <span className="text-xs font-bold tracking-widest text-accent uppercase">
              Micro-Market Directory
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
              Select Your Preferred Residential Corridor
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Each location page features verified project listings, active UP-RERA numbers, pricing ranges, sector connectivity breakdowns, and direct site visit booking.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {locations.map((loc) => {
              const propsInLoc = getPropertiesForLocation(loc.slug);
              return (
                <article
                  key={loc.id}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-accent/40"
                >
                  {/* Image Container */}
                  <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
                    <Image
                      src={loc.heroImage}
                      alt={loc.heroImageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent pointer-events-none" />

                    {/* Top Badges */}
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10 pointer-events-none">
                      <span className="rounded-full bg-primary/95 px-3 py-1 text-xs font-bold text-white shadow-xs backdrop-blur-md">
                        {propsInLoc.length} Verified Properties
                      </span>
                      <span className="rounded-full bg-accent/90 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
                        {loc.priceRange}
                      </span>
                    </div>

                    {/* Bottom Location Label on Image */}
                    <div className="absolute bottom-3 left-4 right-4 z-10">
                      <p className="text-xs font-semibold text-accent flex items-center gap-1.5 uppercase tracking-wider">
                        <IconMapPin className="w-3.5 h-3.5" />
                        <span>Delhi NCR Prime Hub</span>
                      </p>
                      <h3 className="text-xl font-bold text-white leading-snug drop-shadow-xs">
                        <Link href={`/locations/${loc.slug}`} className="hover:text-accent-gold transition-colors">
                          {loc.name}
                        </Link>
                      </h3>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {loc.tagline}
                      </p>

                      {/* Key Sectors Pills */}
                      <div className="mt-4 pt-3 border-t border-slate-100">
                        <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                          Key Sectors & Enclaves:
                        </span>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {loc.keySectors.slice(0, 4).map((sec, idx) => (
                            <span
                              key={idx}
                              className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium"
                            >
                              {sec}
                            </span>
                          ))}
                          {loc.keySectors.length > 4 && (
                            <span className="text-xs px-2 py-1 rounded-md bg-accent/10 text-accent font-semibold">
                              +{loc.keySectors.length - 4} more
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Footer CTA Button */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-slate-500 line-clamp-1 flex-1" title={loc.typicalBhk}>
                        {loc.typicalBhk}
                      </span>
                      <Link
                        href={`/locations/${loc.slug}`}
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-primary hover:bg-primary-hover active:scale-95 px-4 py-2 text-xs font-bold !text-white shadow-xs transition-all"
                      >
                        <span className="!text-white whitespace-nowrap">Explore Corridor</span>
                        <IconArrowRight className="w-3.5 h-3.5 !text-white transition-transform group-hover:translate-x-1 shrink-0" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Why Invest in NCR Residential Corridors */}
        <section className="bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 border-y border-slate-200">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold tracking-widest text-accent uppercase">
                Advisory Insights
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                Why Delhi NCR Corridors Lead Residential Growth
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Strategic infrastructure milestones have positioned Noida, Greater Noida, Yamuna Expressway, and Ghaziabad as India’s highest real-estate absorption zones.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="p-3.5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2 sm:space-y-3">
                <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center font-bold">
                  <IconShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <h3 className="text-xs sm:text-base font-bold text-slate-900 leading-snug">
                  100% UP-RERA Compliance
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed line-clamp-3 sm:line-clamp-none">
                  Strict regulatory enforcement ensures audited project escrow accounts, defined delivery milestones, and transparent carpet area declarations.
                </p>
              </div>

              <div className="p-3.5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2 sm:space-y-3">
                <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center font-bold">
                  <IconPlane className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <h3 className="text-xs sm:text-base font-bold text-slate-900 leading-snug">
                  Jewar Airport Economic Hub
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed line-clamp-3 sm:line-clamp-none">
                  Noida International Airport at Jewar is catalyzing multinational cargo hubs, logistics parks, hospitality clusters, and exponential employment.
                </p>
              </div>

              <div className="p-3.5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2 sm:space-y-3">
                <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center font-bold">
                  <IconTrain className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <h3 className="text-xs sm:text-base font-bold text-slate-900 leading-snug">
                  Multi-Modal Transit
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed line-clamp-3 sm:line-clamp-none">
                  Aqua Line metro extensions, the 14-lane Delhi-Meerut Expressway, and Namo Bharat RRTS deliver high-speed, signal-free daily commuting.
                </p>
              </div>

              <div className="p-3.5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2 sm:space-y-3">
                <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center font-bold">
                  <IconBuilding className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <h3 className="text-xs sm:text-base font-bold text-slate-900 leading-snug">
                  Low-Density Urban Planning
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed line-clamp-3 sm:line-clamp-none">
                  Dedicated green sports cities (Sector 150) and golf enclaves (Jaypee Greens) guarantee clean air, high green ratios, and long-term livability.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Location Consultation CTA - Full Width & Centered with Solid Overlay (NO GRADIENT) */}
        <section className="relative w-full overflow-hidden py-16 sm:py-20 lg:py-24 text-white">
          {/* Background Image */}
          <Image
            src="/images/hero-ncr-skyline.jpg"
            alt="Delhi NCR Real Estate Corridors Advisory"
            fill
            sizes="100vw"
            className="object-cover object-center"
          />

         

          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
              {/* Trust Badge with Live Indicator */}
              <div className="flex justify-center">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 border border-white/20 text-white backdrop-blur-xs">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
                  </span>
                  <span>Zero-Brokerage Homebuyer Advisory • UP-RERA Certified</span>
                </span>
              </div>

              {/* Headline */}
              <h2 className="mt-5 text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.15] text-white text-center">
                Not sure which NCR corridor matches your{" "}
                <span className="text-accent">budget &amp; timeline</span>?
              </h2>

              <p className="mt-3.5 text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl mx-auto text-center">
                Connect with an Aastha Realators Homes corridor specialist. We provide unbiased, data-backed micro-market comparisons, builder delivery track record audits, and scheduled physical site visits.
              </p>

              

              {/* Actions Row - Centered */}
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
                <Link
                  href="/contact"
                  className="btn-accent-gold inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold text-white shadow-lg transition-all active:scale-95 cursor-pointer"
                >
                  <span>Request Corridor Comparison</span>
                  <IconArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href={BRAND_INFO.phoneHref}
                  className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/20 active:scale-95"
                >
                  <IconPhone className="h-4 w-4 text-accent" />
                  <span>Call: {BRAND_INFO.phone}</span>
                </a>

                <a
                  href={`https://wa.me/919891321123?text=${encodeURIComponent(
                    "Hello Aastha Realators, I would like guidance on choosing the best NCR property corridor."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-emerald-500/40 bg-[#25D366] hover:bg-[#20ba59] px-7 py-3.5 text-sm font-semibold text-white transition-all active:scale-95"
                >
                  <IconWhatsApp className="h-5 w-5 text-white" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
