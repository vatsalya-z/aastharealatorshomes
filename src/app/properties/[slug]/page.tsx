import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PropertyCard } from "@/components/PropertyCard";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { CorridorLinks } from "@/components/seo/CorridorLinks";
import {
  getAllProperties,
  getPropertyBySlug,
  getRelatedProperties,
} from "@/lib/propertyStore";
import { toLocationSlug } from "@/data/locations";
import { PropertyDetailClient } from "./PropertyDetailClient";
import { getRealEstateListingSchema } from "@/lib/seo/schema";
import { IconArrowRight } from "@/components/Icons";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const properties = getAllProperties();
  return properties.map((p) => ({
    slug: p.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const property = getPropertyBySlug(slug);

  if (!property) {
    return {
      title: "Property Not Found | Aastha Realators Homes",
    };
  }

  const title = `${property.name} by ${property.builder?.name || "Developer"} in ${property.city} | Price, Layout, UP-RERA`;
  const description = property.description
    ? `${property.name} in ${property.locality || property.city}: ${property.configs} luxury apartments starting from ${property.priceRangeLabel}. UP-RERA: ${property.reraId || "Verified"}. Schedule site visit.`
    : `Explore ${property.name} featuring ${property.configs} luxury apartments in ${property.city}. RERA verified with pricing starting from ${property.priceRangeLabel}.`;

  const ogImage = property.image.startsWith("http")
    ? property.image
    : `https://www.aastharealatorshomes.com${property.image}`;

  return {
    title,
    description,
    keywords: [
      `${property.name}`,
      `${property.name} ${property.city}`,
      `${property.name} price list`,
      `${property.name} floor plan`,
      `${property.name} RERA number`,
      `${property.builder?.name || "Builder"} new project ${property.city}`,
      `luxury apartments ${property.locality || property.city}`,
    ],
    alternates: {
      canonical: `https://www.aastharealatorshomes.com/properties/${property.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `https://www.aastharealatorshomes.com/properties/${property.slug}`,
      siteName: "Aastha Realators Homes",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${property.name} by ${property.builder?.name || "Developer"} in ${property.city}`,
        },
      ],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function PropertyDetailPage({ params }: Props) {
  const { slug } = await params;
  const property = getPropertyBySlug(slug);

  if (!property) {
    notFound();
  }

  const related = getRelatedProperties(property, 3);
  const jsonLd = getRealEstateListingSchema(property);

  return (
    <div className="min-h-screen bg-bg text-foreground flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar />

      <main className="flex-1 pt-14 sm:pt-16 lg:pt-[76px] pb-16 lg:pb-24">
        {/* Breadcrumb Navigation with Structured Data */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <Breadcrumbs
            items={[
              { name: "Properties", url: "/properties" },
              { name: property.city, url: `/locations/${toLocationSlug(property.city)}` },
              { name: property.name, url: `/properties/${property.slug}` },
            ]}
          />
        </div>

        {/* Client Interactive Section (Hero, Lightbox, Floor Plan Tabs, Enquiry Modal) */}
        <PropertyDetailClient property={property} />

        {/* Similar / Related Properties in Corridor */}
        {related.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-16 sm:mt-24 pt-12 border-t border-border">
            <div className="mx-auto max-w-2xl text-center mb-10">
              <span className="text-xs font-semibold tracking-widest text-accent uppercase">
                Explore More Developments
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-foreground sm:text-3xl">
                Similar Properties in {property.city}
              </h2>
            </div>

            <div className="card-grid">
              {related.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>

            <div className="mt-10 text-center">
              <Link
                href={`/properties?city=${encodeURIComponent(property.city)}`}
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-primary bg-surface px-8 py-3.5 text-sm font-semibold !text-slate-800 text-slate-800 shadow-xs transition-all duration-200 hover:!bg-primary hover:!text-white hover:-translate-y-0.5"
              >
                <span className="!text-slate-800 text-slate-800 group-hover:!text-white">
                  View All Properties in {property.city}
                </span>
                <IconArrowRight className="h-4 w-4 !text-slate-800 text-slate-800 group-hover:!text-white" />
              </Link>
            </div>
          </section>
        )}

        {/* Cross-Corridor Silo Links */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CorridorLinks currentCorridor={property.city} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
