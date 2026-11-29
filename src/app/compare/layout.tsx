import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compare Properties Side-by-Side | Aastha Realators Homes",
  description:
    "Evaluate up to 4 residential projects across Delhi NCR side by side. Compare base prices, price per sq.ft., UP-RERA registration, possession dates, and metro distance.",
  keywords: [
    "compare properties side by side",
    "NCR property comparison tool",
    "compare flat prices Noida",
    "RERA project comparison",
    "apartment layout comparison Greater Noida",
  ],
  alternates: {
    canonical: "https://aastharealatorshomes.com/compare",
  },
  openGraph: {
    title: "Side-by-Side Property Comparison Engine | Aastha Realators Homes",
    description:
      "Objective specification comparison across premier Delhi NCR residential developments. Evaluate pricing benchmarks, UP-RERA compliance, and layout efficiency.",
    url: "https://aastharealatorshomes.com/compare",
    siteName: "Aastha Realators Homes",
    images: [
      {
        url: "/images/compare-hero-hdr.jpg",
        width: 1200,
        height: 630,
        alt: "Aastha Realators Homes Property Comparison Platform",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Compare NCR Residential Properties Side-by-Side",
    description:
      "Objective evaluation across pricing, RERA compliance, carpet efficiency, and transit connectivity.",
    images: ["/images/compare-hero-hdr.jpg"],
  },
};

const compareSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://aastharealatorshomes.com/compare/#app",
      name: "Aastha Realators Homes Property Comparison Engine",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: "https://aastharealatorshomes.com/compare",
      description:
        "Interactive real estate comparison tool enabling homebuyers to benchmark up to 4 residential properties across price, carpet area, UP-RERA compliance, and amenities.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
      },
    },
    {
      "@type": "WebPage",
      "@id": "https://aastharealatorshomes.com/compare/#webpage",
      url: "https://aastharealatorshomes.com/compare",
      name: "Compare Properties Side-by-Side | Aastha Realators Homes",
      description:
        "Evaluate up to 4 residential projects across Delhi NCR side by side. Compare base prices, price per sq.ft., UP-RERA registration, possession dates, and metro distance.",
      breadcrumb: {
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
            name: "Compare Properties",
            item: "https://aastharealatorshomes.com/compare",
          },
        ],
      },
    },
  ],
};

export default function CompareLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(compareSchema) }}
      />
      {children}
    </>
  );
}
