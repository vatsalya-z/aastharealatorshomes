import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHero } from "@/components/common/PageHero";
import {
  getAllLocations,
  getLocationBySlug,
  getPropertiesForLocation,
  NCR_LOCATIONS,
} from "@/data/locations";
import { LocationPropertiesClient } from "./LocationPropertiesClient";
import {
  FiArrowRight,
  FiCheck,
  FiMapPin,
  FiPhone,
  FiClock,
  FiCheckCircle,
  FiShield,
  FiTrendingUp,
} from "react-icons/fi";
import {
  RiBuilding4Line,
  RiWhatsappFill,
  RiCompass3Line,
} from "react-icons/ri";
import {
  MdOutlineDirectionsSubway,
  MdOutlineFlightTakeoff,
  MdVerified,
} from "react-icons/md";
import { HiOutlineSparkles, HiChevronDown } from "react-icons/hi2";
import { BRAND_INFO } from "@/data/homepage";

interface LocationPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return NCR_LOCATIONS.map((loc) => ({
    slug: loc.slug,
  }));
}

export async function generateMetadata({ params }: LocationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const loc = getLocationBySlug(slug);

  if (!loc) {
    return {
      title: "Location Not Found | Aastha Realators Homes",
    };
  }

  const canonicalUrl = `https://aastharealatorshomes.com/locations/${loc.slug}`;

  return {
    title: loc.metaTitle,
    description: loc.metaDescription,
    keywords: [
      `Properties in ${loc.name}`,
      `Flats in ${loc.name}`,
      `Luxury apartments ${loc.name}`,
      `${loc.name} real estate`,
      `RERA registered projects ${loc.name}`,
      ...loc.keySectors.map((s) => `Properties in ${s}`),
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: loc.metaTitle,
      description: loc.metaDescription,
      url: canonicalUrl,
      siteName: "Aastha Realators Homes",
      type: "website",
      images: [
        {
          url: loc.heroImage.startsWith("http")
            ? loc.heroImage
            : `https://aastharealatorshomes.com${loc.heroImage}`,
          width: 1200,
          height: 630,
          alt: loc.heroImageAlt,
        },
      ],
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title: loc.metaTitle,
      description: loc.metaDescription,
      images: [
        loc.heroImage.startsWith("http")
          ? loc.heroImage
          : `https://aastharealatorshomes.com${loc.heroImage}`,
      ],
    },
  };
}

export default async function LocationDetailPage({ params }: LocationPageProps) {
  const { slug } = await params;
  const loc = getLocationBySlug(slug);

  if (!loc) {
    notFound();
  }

  const properties = getPropertiesForLocation(loc.slug);
  const featuredProperties = properties.slice(0, 3);
  const canonicalUrl = `https://aastharealatorshomes.com/locations/${loc.slug}`;

  // Nearby locations data
  const nearbyLocations = loc.nearbySlugs
    .map((s) => getLocationBySlug(s))
    .filter((l): l is NonNullable<typeof l> => l !== null);

  // Schema.org Structured Data
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: loc.metaTitle,
        description: loc.metaDescription,
        isPartOf: {
          "@type": "WebSite",
          "@id": "https://aastharealatorshomes.com/#website",
          name: "Aastha Realators Homes",
          url: "https://aastharealatorshomes.com",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://aastharealatorshomes.com",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Locations",
            item: "https://aastharealatorshomes.com/locations",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: loc.name,
            item: canonicalUrl,
          },
        ],
      },
      {
        "@type": "Place",
        "@id": `${canonicalUrl}#place`,
        name: loc.name,
        description: loc.overview,
        address: {
          "@type": "PostalAddress",
          addressRegion: "Uttar Pradesh",
          addressCountry: "IN",
        },
      },
      ...(loc.faqs && loc.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: loc.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            },
          ]
        : []),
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
        {/* SECTION 1: Location Hero Section (Styled matching Home Page Hero) */}
        <PageHero
          compact={false}
          imageOnMobile
          variant="dark"
          breadcrumbs={[
            { name: "Locations", url: "/locations" },
            { name: loc.name, url: `/locations/${loc.slug}` },
          ]}
          eyebrow={`VERIFIED NCR CORRIDOR • ${loc.shortName.toUpperCase()}`}
          titlePrefix="Properties in"
          titleHighlight={loc.name}
          animatedWords={["Verified Projects", "Direct Builder Rates", "UP-RERA Checked", "Site Visit Ready"]}
          description={loc.tagline}
          imageSrc={loc.heroImage}
          imageAlt={loc.heroImageAlt}
          imagePriority
          supportingLine="UP-RERA Registered Platform • Reg: UPRERAAGT0000827072025 • Zero Buyer Brokerage"
          primaryCta={{
            label: "Explore Properties",
            href: "#properties-list",
            icon: <FiArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />,
          }}
          secondaryCta={{
            label: "Book Site Visit",
            href: "#enquiry-section",
            icon: <FiCheckCircle className="h-4 w-4 text-accent" />,
          }}
        />

        {/* SECTION 2: Location Introduction & Micro-Market Snapshot */}
        <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="bg-slate-50 rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Detailed Overview (Mobile Centered) */}
              <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
                <div className="flex justify-center lg:justify-start">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                    <FiMapPin className="w-3.5 h-3.5 text-accent" />
                    <span>Micro-Market Intelligence</span>
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  About {loc.headline}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                  {loc.overview}
                </p>
                <div className="p-4 rounded-2xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-600 leading-relaxed text-left">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5 mb-1 text-primary">
                    <MdOutlineDirectionsSubway className="w-4 h-4 text-accent" />
                    Connectivity & Transit Overview:
                  </span>
                  {loc.connectivityDescription}
                </div>
              </div>

              {/* Right Column: Key Corridor Stats Box */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3 mb-4 text-center sm:text-left flex items-center justify-center sm:justify-start gap-2">
                  <HiOutlineSparkles className="w-4 h-4 text-accent" />
                  <span>{loc.name} Quick Snapshot</span>
                </h3>

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-center sm:text-left">
                    <span className="text-[11px] font-semibold text-slate-400 block uppercase">
                      Starting Price
                    </span>
                    <span className="text-base sm:text-lg font-extrabold text-primary block mt-0.5">
                      {loc.priceRange}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-center sm:text-left">
                    <span className="text-[11px] font-semibold text-slate-400 block uppercase">
                      Active Listings
                    </span>
                    <span className="text-base sm:text-lg font-extrabold text-accent block mt-0.5">
                      {properties.length} Verified
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-center sm:text-left">
                    <span className="text-[11px] font-semibold text-slate-400 block uppercase">
                      Typical Layouts
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-700 block mt-0.5">
                      {loc.typicalBhk}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-center sm:text-left">
                    <span className="text-[11px] font-semibold text-slate-400 block uppercase">
                      RERA Status
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-emerald-600 flex items-center justify-center sm:justify-start gap-1 mt-0.5">
                      <FiCheckCircle className="w-3.5 h-3.5" />
                      100% Verified
                    </span>
                  </div>
                </div>

                {/* Key Sectors Tags */}
                <div className="mt-4 pt-3.5 border-t border-slate-100 text-center sm:text-left">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                    Key Sectors & Micro-Pockets:
                  </span>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-1.5">
                    {loc.keySectors.map((sector, i) => (
                      <span
                        key={i}
                        className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium"
                      >
                        {sector}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile Native Centered Action Button */}
            <div className="mt-8 pt-6 border-t border-slate-200/80 flex justify-center">
              <a
                href="#properties-list"
                className="btn-accent-gold btn-shine inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-xs sm:text-sm font-bold text-white shadow-md transition-all active:scale-95"
              >
                <span>View {loc.name} Available Inventory ({properties.length})</span>
                <FiArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* SECTION 3: Available Properties in This Location */}
        <section id="properties-list" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="text-center sm:text-left mb-8 sm:mb-10">
            <div className="flex justify-center sm:justify-start mb-2">
              <span className="text-xs font-bold tracking-widest text-accent uppercase px-3 py-1 rounded-full bg-accent/10 border border-accent/20">
                Current Inventory
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
              Available Properties in {loc.name}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto sm:mx-0">
              Browse RERA-registered developments in {loc.name}. Each listing includes actual developer names, pricing ranges, BHK options, and detailed floor plans.
            </p>
          </div>

          <LocationPropertiesClient properties={properties} locationName={loc.name} />
        </section>

        {/* SECTION 4: Popular Property Packages / Featured Developments */}
        {featuredProperties.length > 0 && (
          <section className="bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 border-y border-slate-200">
            <div className="max-w-7xl mx-auto">
              <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
                <span className="text-xs font-bold tracking-widest text-accent uppercase px-3 py-1 rounded-full bg-accent/10 border border-accent/20 inline-block mb-2">
                  Featured Developments
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Popular Property Packages in {loc.name}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-slate-600">
                  Hand-picked residential projects with high construction velocity, strong builder credibility, and premium clubhouse infrastructure.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {featuredProperties.map((p) => (
                  <div
                    key={p.id}
                    className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow"
                  >
                    <div>
                      <div className="relative aspect-16/10 w-full rounded-xl overflow-hidden mb-4 bg-slate-100">
                        <Image
                          src={p.image || "/images/properties/default-prop.jpg"}
                          alt={`${p.name} in ${p.city}`}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover"
                        />
                        <span className="absolute top-2.5 left-2.5 rounded-full bg-primary/95 text-white text-[10px] font-bold px-2.5 py-0.5">
                          {p.category}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 line-clamp-1">
                        <Link href={`/properties/${p.slug}`} className="hover:text-primary transition-colors">
                          {p.name}
                        </Link>
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                        By {p.builder?.name || "Developer"} • {p.locality ? `${p.locality}, ` : ""}{p.city}
                      </p>

                      <div className="mt-3 flex items-center justify-between text-xs pt-3 border-t border-slate-100">
                        <span className="font-extrabold text-primary">
                          {p.priceRangeLabel || (p.priceLakh ? `₹${p.priceLakh} Cr Onwards` : "Price on Request")}
                        </span>
                        <span className="text-slate-500 font-medium">{p.configs}</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <Link
                        href={`/properties/${p.slug}`}
                        className="inline-flex items-center justify-center gap-1.5 w-full rounded-full bg-primary/10 hover:bg-primary text-primary hover:text-white py-2.5 text-xs font-bold transition-all active:scale-95"
                      >
                        <span>View Project Package</span>
                        <FiArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Centered Button Under Section */}
              <div className="mt-10 flex justify-center">
                <a
                  href="#properties-list"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-primary text-primary hover:bg-primary hover:text-white px-7 py-3 text-xs sm:text-sm font-bold transition-all active:scale-95"
                >
                  <span>Explore All {loc.shortName} Projects</span>
                  <FiArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </section>
        )}

        {/* SECTION 5: Why Choose This Location? */}
        <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <span className="text-xs font-bold tracking-widest text-accent uppercase px-3 py-1 rounded-full bg-accent/10 border border-accent/20 inline-block mb-2">
              Buyer Advantages
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
              Why Choose {loc.name}?
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-600">
              Key lifestyle, economic, and infrastructure factors driving residential preference in this corridor.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {loc.whyChoose.map((point, index) => (
              <div
                key={index}
                className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-white shadow-xs flex items-start gap-4 hover:border-accent/30 transition-colors"
              >
                <div className="h-8 w-8 rounded-full bg-accent/15 text-accent shrink-0 flex items-center justify-center font-bold text-xs mt-0.5">
                  <FiCheck className="w-4 h-4 text-accent" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
                    {point}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Centered Button Under Section */}
          <div className="mt-10 flex justify-center">
            <a
              href="#enquiry-section"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 hover:bg-primary text-white px-7 py-3 text-xs sm:text-sm font-bold transition-all active:scale-95 shadow-xs"
            >
              <span>Get Free {loc.shortName} Investment Advisory</span>
              <FiArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* SECTION 6: Location Highlights and Connectivity */}
        <section className="bg-slate-50 py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-y border-slate-200">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
              <span className="text-xs font-bold tracking-widest text-accent uppercase px-3 py-1 rounded-full bg-accent/10 border border-accent/20 inline-block mb-2">
                Transit & Infrastructure
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
                Connectivity & Key Highlights
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-600">
                Verified travel times, expressway corridors, and transit interchanges serving {loc.name}.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {loc.highlights.map((h, i) => (
                <div
                  key={i}
                  className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2.5 text-center sm:text-left"
                >
                  <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold mx-auto sm:mx-0">
                    <FiMapPin className="h-5 w-5 text-accent" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {h.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {h.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Centered Button Under Section */}
            <div className="mt-10 flex justify-center">
              <a
                href="#enquiry-section"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-primary text-primary hover:bg-primary hover:text-white px-7 py-3 text-xs sm:text-sm font-bold transition-all active:scale-95"
              >
                <span>Plan Your Site Visit Route</span>
                <FiArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* SECTION 7: Property Types Available */}
        <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="text-xs font-bold tracking-widest text-accent uppercase px-3 py-1 rounded-full bg-accent/10 border border-accent/20 inline-block mb-2">
              Configuration Matrix
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
              Property Formats Available in {loc.name}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {loc.propertyTypes.map((type, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-slate-50 text-center border border-slate-200 hover:border-accent/40 transition-colors"
              >
                <RiBuilding4Line className="w-7 h-7 text-accent mx-auto mb-2" />
                <h3 className="text-xs sm:text-sm font-bold text-slate-800">{type}</h3>
                <span className="text-[10px] sm:text-[11px] text-slate-500 mt-1 block">RERA Verified</span>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 8: Explore Nearby Locations */}
        {nearbyLocations.length > 0 && (
          <section className="bg-slate-50 py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-200">
            <div className="max-w-7xl mx-auto">
              <div className="text-center max-w-3xl mx-auto mb-10">
                <span className="text-xs font-bold tracking-widest text-accent uppercase px-3 py-1 rounded-full bg-accent/10 border border-accent/20 inline-block mb-2">
                  Cross-Corridor Discovery
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Explore Nearby NCR Corridors
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-slate-600">
                  Compare infrastructure, connectivity timelines, and pricing benchmarks across adjacent micro-markets.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {nearbyLocations.map((near) => {
                  const nearProps = getPropertiesForLocation(near.slug);
                  return (
                    <Link
                      key={near.id}
                      href={`/locations/${near.slug}`}
                      className="group p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-accent/40 transition-all hover:-translate-y-1"
                    >
                      <div className="relative aspect-16/10 rounded-xl overflow-hidden mb-3 bg-slate-100">
                        <Image
                          src={near.heroImage}
                          alt={near.heroImageAlt}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <span className="absolute top-2.5 left-2.5 rounded-full bg-primary/95 text-white text-[10px] font-bold px-2.5 py-0.5">
                          {nearProps.length} Properties
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-primary transition-colors">
                        {near.name}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                        {near.tagline}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-accent mt-3">
                        <span>Explore Corridor</span>
                        <FiArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </Link>
                  );
                })}
              </div>

              {/* Centered Button Under Section */}
              <div className="mt-10 flex justify-center">
                <Link
                  href="/locations"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-primary text-primary hover:bg-primary hover:text-white px-7 py-3 text-xs sm:text-sm font-bold transition-all active:scale-95"
                >
                  <span>View All NCR Corridors Directory</span>
                  <FiArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* SECTION 9: Frequently Asked Questions (5-6 Comprehensive FAQs) */}
        {loc.faqs && loc.faqs.length > 0 && (
          <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
            <div className="text-center mb-10">
              <span className="text-xs font-bold tracking-widest text-accent uppercase px-3 py-1 rounded-full bg-accent/10 border border-accent/20 inline-block mb-2">
                Common Queries
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
                Frequently Asked Questions about {loc.name}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-600">
                Verified buyer intelligence, legal approvals, pricing benchmarks, and connectivity timelines.
              </p>
            </div>

            <div className="space-y-3.5">
              {loc.faqs.map((faq, idx) => (
                <details
                  key={idx}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 open:shadow-xs transition-all"
                >
                  <summary className="flex items-center justify-between cursor-pointer list-none font-bold text-sm sm:text-base text-slate-900">
                    <span className="pr-4">{faq.question}</span>
                    <span className="h-7 w-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-open:rotate-180 transition-transform shrink-0">
                      <HiChevronDown className="w-4 h-4" />
                    </span>
                  </summary>
                  <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed pt-3 border-t border-slate-100">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>

            {/* Centered Button Under FAQ Section */}
            <div className="mt-10 flex justify-center">
              <a
                href={BRAND_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-primary text-primary hover:bg-primary hover:text-white px-7 py-3 text-xs sm:text-sm font-bold transition-all active:scale-95"
              >
                <FiPhone className="w-4 h-4 text-accent" />
                <span>Have More Questions? Speak to a {loc.shortName} Specialist</span>
              </a>
            </div>
          </section>
        )}

        {/* SECTION 10: Final Enquiry CTA (Ultra-Professional Luxury Card) */}
        <section id="enquiry-section" className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-[#0B1B2B] to-[#07131F] text-white p-8 sm:p-12 lg:p-16 shadow-2xl border border-accent/25">
            {/* Subtle ambient light glows */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-accent/10 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-primary/40 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />

            <div className="relative z-10 max-w-3xl mx-auto text-center lg:text-left lg:mx-0">
              {/* Trust Badge with Live Indicator */}
              <div className="flex justify-center lg:justify-start">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 border border-white/20 text-white backdrop-blur-xs">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
                  </span>
                  <span>RERA-Certified Advisory • Live Consultants Online</span>
                </span>
              </div>

              {/* Headline */}
              <h2 className="mt-5 text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.15]">
                Planning to Buy or Invest in <span className="hero-shimmer-text">{loc.name}</span>?
              </h2>

              <p className="mt-3.5 text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Connect with our certified {loc.name} property consultant. We verify builder track records, UP-RERA approvals, payment schedules, and schedule curated site visits with zero buyer brokerage.
              </p>

              {/* 4 Micro Trust Highlights */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 text-xs text-white/90">
                <div className="flex items-center justify-center lg:justify-start gap-1.5 bg-white/5 border border-white/10 rounded-xl p-2.5">
                  <FiCheck className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span className="font-medium">100% UP-RERA Verified</span>
                </div>
                <div className="flex items-center justify-center lg:justify-start gap-1.5 bg-white/5 border border-white/10 rounded-xl p-2.5">
                  <FiCheck className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span className="font-medium">Zero Brokerage Advisory</span>
                </div>
                <div className="flex items-center justify-center lg:justify-start gap-1.5 bg-white/5 border border-white/10 rounded-xl p-2.5">
                  <FiCheck className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span className="font-medium">Free Cab Site Visits</span>
                </div>
                <div className="flex items-center justify-center lg:justify-start gap-1.5 bg-white/5 border border-white/10 rounded-xl p-2.5">
                  <FiCheck className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span className="font-medium">Direct Developer Rates</span>
                </div>
              </div>

              {/* Actions Row (Centered on Mobile) */}
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                <Link
                  href="/contact"
                  className="btn-accent-gold btn-shine inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold text-white shadow-lg transition-all active:scale-95"
                >
                  <span>Schedule Free Site Visit</span>
                  <FiArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href={BRAND_INFO.phoneHref}
                  className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/20 active:scale-95"
                >
                  <FiPhone className="h-4 w-4 text-accent" />
                  <span>Call: {BRAND_INFO.phone}</span>
                </a>

                <a
                  href={`https://wa.me/919891321123?text=${encodeURIComponent(`Hello Aastha Realators, I am interested in verified properties in ${loc.name}. Please share details.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-600/30 px-7 py-3.5 text-sm font-semibold text-white transition-all hover:bg-emerald-600/40 active:scale-95"
                >
                  <RiWhatsappFill className="h-4 w-4 text-emerald-400" />
                  <span>WhatsApp Enquiry</span>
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
