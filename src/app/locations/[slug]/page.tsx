import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  getLocationBySlug,
  getPropertiesForLocation,
  NCR_LOCATIONS,
} from "@/data/locations";
import { LocationDetailClient } from "./LocationDetailClient";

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

  const canonicalUrl = `https://www.aastharealatorshomes.com/locations/${loc.slug}`;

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
            : `https://www.aastharealatorshomes.com${loc.heroImage}`,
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
          : `https://www.aastharealatorshomes.com${loc.heroImage}`,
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
  const canonicalUrl = `https://www.aastharealatorshomes.com/locations/${loc.slug}`;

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
        <LocationDetailClient
          loc={loc}
          properties={properties}
          featuredProperties={featuredProperties}
          nearbyLocations={nearbyLocations}
        />
      </main>

      <Footer />
    </div>
  );
}