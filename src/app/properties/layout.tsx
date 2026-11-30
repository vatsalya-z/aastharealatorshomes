import { Metadata } from "next";
import { getAllProperties } from "@/lib/propertyStore";
import { getCollectionPageSchema } from "@/lib/seo/schema";

export const metadata: Metadata = {
  title: "Properties in Noida, Greater Noida & Yamuna Expressway | 54+ RERA Verified Projects",
  description:
    "Explore 54+ UP-RERA registered residential developments across Noida Expressway, Greater Noida West, and Yamuna Expressway. Filter by BHK, possession status, and budget.",
  keywords: [
    "properties in Noida",
    "flats in Greater Noida West",
    "Yamuna Expressway residential projects",
    "luxury apartments Noida Expressway",
    "RERA registered projects Delhi NCR",
    "ready to move flats Noida",
    "penthouses for sale NCR",
  ],
  alternates: {
    canonical: "https://www.aastharealatorshomes.com/properties",
  },
  openGraph: {
    title: "Verified Properties in Noida, Greater Noida & Yamuna Expressway | Aastha Realators Homes",
    description:
      "Explore 54+ UP-RERA registered luxury apartments, golf villas, and family townships across prime Delhi NCR corridors. Compare prices, floor plans, and RERA credentials.",
    url: "https://www.aastharealatorshomes.com/properties",
    siteName: "Aastha Realators Homes",
    images: [
      {
        url: "/images/properties-hero-hdr.jpg",
        width: 1200,
        height: 630,
        alt: "Aastha Realators Homes NCR Verified Properties Portfolio",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Properties in Noida & Greater Noida | Aastha Realators Homes",
    description:
      "Explore 54+ UP-RERA verified luxury apartments across prime Delhi NCR growth corridors.",
    images: ["/images/properties-hero-hdr.jpg"],
  },
};

export default function PropertiesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const properties = getAllProperties();
  const collectionSchema = getCollectionPageSchema(properties);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      {children}
    </>
  );
}
