import { Suspense } from "react";
import { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BRAND_INFO } from "@/data/homepage";
import { getContactPageSchema, getLocalBusinessSchema } from "@/lib/seo/schema";
import { RelatedPages } from "@/components/seo/RelatedPages";
import { ContactFormClient } from "./ContactFormClient";
import { PageHero } from "@/components/common/PageHero";
import {
  IconArrowRight,
  IconClock,
  IconExternalLink,
  IconMail,
  IconMapPin,
  IconPhone,
  IconShieldCheck,
  IconWhatsAppColor,
} from "@/components/Icons";

export const metadata: Metadata = {
  title: "Contact Us — Advisory Desks & Site Visits | Aastha Realators Homes",
  description:
    "Get in touch with Aastha Realators Homes (UP-RERA No: UPRERAAGT0000827072025). Phone: +91 9891 321 123. Offices in Greater Noida West & Sector 63 Noida.",
  keywords: [
    "Contact Aastha Realators Homes",
    "real estate office Greater Noida West",
    "property consultant Sector 63 Noida",
    "schedule site visit Noida properties",
    "Aastha Realators customer care phone",
    "+91 9891 321 123",
  ],
  alternates: {
    canonical: "https://www.aastharealatorshomes.com/contact",
  },
  openGraph: {
    title: "Contact Us | Aastha Realators Homes",
    description:
      "Looking for the right property or need expert guidance? Connect with our RERA-certified property advisors for tailored NCR recommendations.",
    url: "https://www.aastharealatorshomes.com/contact",
    siteName: "Aastha Realators Homes",
    images: [
      {
        url: "/images/contact-hero-hdr.jpg",
        width: 1200,
        height: 630,
        alt: "Aastha Realators Homes Advisory Hub",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Aastha Realators Homes",
    description: "Connect with our RERA-certified advisors for project inventory and site visits.",
    images: ["/images/contact-hero-hdr.jpg"],
  },
};

export default function ContactPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      getContactPageSchema(),
      ...getLocalBusinessSchema(),
    ],
  };

  const directionsGreaterNoida = "https://maps.google.com/?q=Techzone+4+Greater+Noida+West";
  const directionsNoida = "https://maps.google.com/?q=Sector+63+Noida+Uttar+Pradesh";

  return (
    <div className="min-h-screen bg-[var(--bg)] text-foreground flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar />

      <main className="flex-1 pb-16 lg:pb-24">
        {/* Universal Split Hero Section */}
        <PageHero
          id="contact-hero"
          breadcrumbs={[{ name: "Contact Us", url: "/contact" }]}
          eyebrow="CERTIFIED REAL ESTATE ADVISORY DESK"
          titlePrefix="Get in Touch with"
          titleHighlight="Aastha Realators Homes"
          animatedWords={[
            "Let's Find Your Property",
            "Connect With Our Experts",
            "Dedicated NCR Advisory",
            "Personalized Consultation",
          ]}
          description="Looking for the right property or need expert guidance? Our team is here to help you find the right property solution across Delhi NCR growth corridors."
          primaryCta={{
            label: "Send Us an Enquiry",
            href: "#contact-form",
          }}
          secondaryCta={{
            label: `Call Helpline: ${BRAND_INFO.phone}`,
            href: BRAND_INFO.phoneHref,
            icon: <IconPhone className="h-4 w-4" />,
          }}
          supportingLine="Offices in Techzone 4 Greater Noida West & Sector 63 Noida"
          imageSrc="/images/contact-hero-hdr.jpg"
          imageAlt="Aastha Realators Homes Real Estate Consultation Desk and NCR Advisory Lounge"
          imagePriority={true}
        />

        {/* SECTION 2: Professional Contact Information Cards */}
        <section aria-label="Direct Contact Channels" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-10 sm:mt-12 relative z-20">
          <div className="card-grid-reveal grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Phone Card */}
            <div className="card flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-white p-3.5 min-[480px]:p-6 shadow-xs">
              <div>
                <div className="flex h-9 w-9 sm:h-12 sm:w-12 items-center justify-center rounded-xl sm:rounded-2xl bg-[var(--bg)] text-[var(--primary)]">
                  <IconPhone className="h-4 w-4 sm:h-6 sm:w-6" />
                </div>
                <h2 className="mt-3 sm:mt-4 text-xs sm:text-base font-bold text-foreground">Phone Helpline</h2>
                <p className="mt-1 text-[11px] sm:text-xs text-muted-foreground leading-relaxed line-clamp-2 sm:line-clamp-none">
                  Direct assistance for project inventory, site visits &amp; tailored advisory.
                </p>
                <a
                  href={BRAND_INFO.phoneHref}
                  className="mt-2.5 sm:mt-3 block text-xs sm:text-base font-extrabold text-primary hover:underline truncate"
                >
                  {BRAND_INFO.phone}
                </a>
              </div>

              <div className="mt-3.5 sm:mt-5 pt-2.5 sm:pt-3 border-t border-[var(--border)]">
                <a
                  href={`https://wa.me/919891321123?text=${encodeURIComponent("Hello Aastha Realators Homes, I am interested in property guidance.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
                >
                  <IconWhatsAppColor className="h-4 w-4 shrink-0" />
                  <span>WhatsApp Chat</span>
                </a>
              </div>
            </div>

            {/* Email Card */}
            <div className="card flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-white p-3.5 min-[480px]:p-6 shadow-xs">
              <div>
                <div className="flex h-9 w-9 sm:h-12 sm:w-12 items-center justify-center rounded-xl sm:rounded-2xl bg-[var(--bg)] text-[var(--primary)]">
                  <IconMail className="h-4 w-4 sm:h-6 sm:w-6" />
                </div>
                <h2 className="mt-3 sm:mt-4 text-xs sm:text-base font-bold text-foreground">Official Email</h2>
                <p className="mt-1 text-[11px] sm:text-xs text-muted-foreground leading-relaxed line-clamp-2 sm:line-clamp-none">
                  Send your detailed requirements or builder partnership inquiries.
                </p>
                <a
                  href={BRAND_INFO.emailHref}
                  className="mt-2.5 sm:mt-3 block text-[11px] sm:text-xs font-bold text-primary truncate hover:underline"
                >
                  {BRAND_INFO.email}
                </a>
              </div>

              <div className="mt-3.5 sm:mt-5 pt-2.5 sm:pt-3 border-t border-[var(--border)]">
                <span className="text-[10px] sm:text-[11px] text-muted-foreground">
                  Response: &lt; 2 hrs
                </span>
              </div>
            </div>

            {/* Office Hubs Card */}
            <div className="card flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-white p-3.5 min-[480px]:p-6 shadow-xs">
              <div>
                <div className="flex h-9 w-9 sm:h-12 sm:w-12 items-center justify-center rounded-xl sm:rounded-2xl bg-[var(--bg)] text-[var(--primary)]">
                  <IconMapPin className="h-4 w-4 sm:h-6 sm:w-6" />
                </div>
                <h2 className="mt-3 sm:mt-4 text-xs sm:text-base font-bold text-foreground">Consultation Hubs</h2>
                <p className="mt-1 text-[11px] sm:text-xs text-muted-foreground leading-relaxed line-clamp-2 sm:line-clamp-none">
                  Techzone 4, Greater Noida West &amp; Sector 63, Noida.
                </p>
                <div className="mt-2.5 sm:mt-3 space-y-1 text-[11px] sm:text-xs text-foreground font-medium">
                  <p className="line-clamp-2">📍 {BRAND_INFO.offices[0].address}</p>
                </div>
              </div>

              <div className="mt-3.5 sm:mt-5 pt-2.5 sm:pt-3 border-t border-[var(--border)]">
                <a
                  href={directionsGreaterNoida}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-primary hover:underline"
                >
                  <IconExternalLink className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  <span>Google Maps</span>
                </a>
              </div>
            </div>

            {/* Operating Hours Card */}
            <div className="card flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-white p-3.5 min-[480px]:p-6 shadow-xs">
              <div>
                <div className="flex h-9 w-9 sm:h-12 sm:w-12 items-center justify-center rounded-xl sm:rounded-2xl bg-[var(--bg)] text-[var(--primary)]">
                  <IconClock className="h-4 w-4 sm:h-6 sm:w-6" />
                </div>
                <h2 className="mt-3 sm:mt-4 text-xs sm:text-base font-bold text-foreground">Operating Hours</h2>
                <p className="mt-1 text-[11px] sm:text-xs text-muted-foreground leading-relaxed line-clamp-2 sm:line-clamp-none">
                  In-person portfolio advisory &amp; scheduled site tour hours.
                </p>
                <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm font-extrabold text-foreground truncate">
                  {BRAND_INFO.hours}
                </p>
              </div>

              <div className="mt-3.5 sm:mt-5 pt-2.5 sm:pt-3 border-t border-[var(--border)]">
                <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-muted-foreground">
                  <IconShieldCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-accent" />
                  <span>RERA: {BRAND_INFO.reraNumber}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Main Contact Form & Advisory Highlights */}
        <div id="contact-form" className="reveal-up mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-16 sm:mt-24">
          <Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading contact form...</div>}>
            <ContactFormClient />
          </Suspense>
        </div>

        {/* SECTION 4: Interactive Google Maps & Physical Coordinates */}
        <section aria-label="Physical Office Locations" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-16 sm:mt-24">
          <div className="rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-10 shadow-sm">
            <div className="mx-auto max-w-2xl text-center mb-8">
              <span className="reveal-up text-xs font-semibold tracking-widest text-accent uppercase">
                Physical Consultation Centers
              </span>
              <div className="gold-accent-line reveal" aria-hidden="true" />
              <h2 className="reveal-up mt-2 text-2xl font-extrabold text-foreground sm:text-3xl" data-delay="100">
                Visit Us in Greater Noida West &amp; Noida
              </h2>
              <p className="reveal-up mt-1 text-xs sm:text-sm text-muted-foreground" data-delay="180">
                Centrally located in tech corridors with dedicated parking and conference meeting suites.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={directionsGreaterNoida}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover transition-colors"
                >
                  <IconExternalLink className="h-3.5 w-3.5 text-accent" />
                  Techzone 4 Directions
                </a>

                <a
                  href={directionsNoida}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover transition-colors"
                >
                  <IconExternalLink className="h-3.5 w-3.5 text-accent" />
                  Sector 63 Directions
                </a>
              </div>
            </div>

            {/* Map Container */}
            <div className="relative aspect-[16/8] sm:aspect-[21/9] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-muted shadow-inner">
              <iframe
                title="Aastha Realators Homes Location Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d112104.29828453443!2d77.34685322882855!3d28.592036495475354!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce5662bb11633%3A0xc3b839352e6f4772!2sTechzone%204%2C%20Greater%20Noida%2C%20Uttar%20Pradesh!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full grayscale-[25%] contrast-[105%]"
              />
            </div>
          </div>
        </section>

        {/* SECTION 4.5: Connected Exploration (SEO Silo Architecture) */}
        <section aria-label="Explore Property Portfolios and Guides" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-16 sm:mt-24">
          <RelatedPages
            title="Explore Verified Portfolios & NCR Guides"
            subtitle="Before your consultation, explore our curated property directory, corridor price trends, and side-by-side comparison tool:"
            items={[
              {
                title: "54+ Verified Residential Projects",
                description: "Browse luxury apartments, golf residences, and villas across Noida, Greater Noida & Yamuna Expressway.",
                href: "/properties",
                badge: "Property Inventory",
              },
              {
                title: "NCR Location Guides & Master Plans",
                description: "Deep dive into metro connectivity, airport access, and price appreciation across prime micro-markets.",
                href: "/locations",
                badge: "Corridor Directory",
              },
              {
                title: "Side-by-Side Property Comparator",
                description: "Evaluate layouts, builder track record, delivery timelines, and price per sq.ft. across 2 or 3 projects.",
                href: "/compare",
                badge: "Comparison Tool",
              },
            ]}
          />
        </section>

        {/* SECTION 5: Final CTA */}
        <section aria-label="Explore Portfolio or Contact" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-16 sm:mt-24">
          <div className="relative overflow-hidden rounded-3xl bg-primary p-8 sm:p-12 lg:p-16 text-center text-white shadow-xs">
            <span className="inline-block rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-semibold tracking-widest text-[var(--accent)] uppercase backdrop-blur-md">
              ✦ Seamless Real Estate Journey
            </span>

            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
              Let&apos;s Find Your Perfect Property
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base text-white/80 leading-relaxed font-light">
              Connect with our team today and get assistance with your property requirements, price negotiations, RERA compliance checks, and personalized site tours.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/properties"
                className="btn-accent-gold btn-shine inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold text-white shadow-xl transition-all duration-200 hover:-translate-y-0.5"
              >
                Explore Properties
                <IconArrowRight className="h-4 w-4" />
              </Link>

              <a
                href={BRAND_INFO.phoneHref}
                className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-8 py-3.5 text-sm font-semibold text-white backdrop-blur-md shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20"
              >
                <IconPhone className="h-4 w-4" />
                Contact Our Team
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
