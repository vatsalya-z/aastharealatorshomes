import { Metadata } from "next";
import dynamic from "next/dynamic";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { OwnerSection } from "@/components/OwnerSection";
import { StatsSection } from "@/components/StatsSection";
import { AboutSection } from "@/components/AboutSection";
import { PropertiesAndCompare } from "@/components/PropertiesAndCompare";
import { LocationsSection } from "@/components/LocationsSection";
import { FinalCtaSection } from "@/components/FinalCtaSection";
import { Footer } from "@/components/Footer";
import { getFAQPageSchema } from "@/lib/seo/schema";

const TestimonialsSection = dynamic(() =>
  import("@/components/TestimonialsSection").then((m) => m.TestimonialsSection)
);
const FAQSection = dynamic(() =>
  import("@/components/FAQSection").then((m) => m.FAQSection)
);
const VisitUsSection = dynamic(() =>
  import("@/components/VisitUsSection").then((m) => m.VisitUsSection)
);

export const metadata: Metadata = {
  title: "Aastha Realators Homes | Buy Verified Luxury Properties in Delhi NCR",
  description:
    "Explore 54+ UP-RERA registered residential properties across Noida Expressway, Greater Noida, Yamuna Expressway & Ghaziabad. Objective side-by-side comparison & zero-brokerage advisory.",
  keywords: [
    "Aastha Realators Homes",
    "NCR real estate",
    "luxury apartments Noida Expressway",
    "flats in Greater Noida West",
    "Yamuna Expressway projects near Jewar Airport",
    "compare NCR properties",
    "UP-RERA verified real estate agents",
  ],
  alternates: {
    canonical: "https://www.aastharealatorshomes.com",
  },
  openGraph: {
    title: "Aastha Realators Homes | Find & Compare Verified NCR Properties",
    description:
      "Explore vetted residential projects with transparent pricing, live inventory, and objective side-by-side comparison across Delhi NCR.",
    url: "https://www.aastharealatorshomes.com",
    siteName: "Aastha Realators Homes",
    images: [
      {
        url: "/images/hero-main.jpg",
        width: 1600,
        height: 900,
        alt: "Aastha Realators Homes NCR Real Estate Advisory Platform",
      },
    ],
    type: "website",
  },
};

const HOMEPAGE_FAQS = [
  {
    question: "What is Aastha Realators Homes?",
    answer:
      "Aastha Realators Homes is a UP-RERA registered real estate discovery and comparison platform (Reg No: UPRERAAGT0000827072025) that helps homebuyers explore and compare verified residential properties across Delhi NCR.",
  },
  {
    question: "How can I compare different properties?",
    answer:
      "You can select up to 4 properties from our listings and compare their pricing benchmarks, UP-RERA compliance, carpet area efficiency, floor plans, and metro distance side by side.",
  },
  {
    question: "Which locations are covered by Aastha Realators Homes?",
    answer:
      "Aastha Realators Homes covers prime Delhi NCR corridors including Noida Expressway, Greater Noida West, Greater Noida East (Jaypee Greens), Yamuna Expressway (Jewar Airport corridor), and Ghaziabad.",
  },
  {
    question: "Can I view property details and amenities?",
    answer:
      "Yes. You can explore verified project specifications, master layouts, floor plans with carpet dimensions, RERA registration numbers, and confirmed amenities for every listed project.",
  },
  {
    question: "How can I get assistance regarding a property?",
    answer:
      "You can contact our RERA-certified advisors directly by calling +91 9891 321 123 or booking a consultation appointment online with complimentary site visit cab assistance.",
  },
  {
    question: "Is Aastha Realators Homes useful for property investors?",
    answer:
      "Yes. The platform provides data-backed corridor growth evaluation, infrastructure proximity metrics, and price-per-square-foot benchmarking to help investors make sound capital allocation decisions.",
  },
];

export default function HomePage() {
  const faqSchema = getFAQPageSchema(HOMEPAGE_FAQS);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <HeroSection />
        <StatsSection />
        <OwnerSection />
        <AboutSection />
        <PropertiesAndCompare />
        <LocationsSection />
        <TestimonialsSection />
        <FAQSection />
        <VisitUsSection id="contact" />
        <FinalCtaSection />
      </main>
      <Footer />
    </>
  );
}
