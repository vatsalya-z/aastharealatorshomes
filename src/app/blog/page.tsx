import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHero } from "@/components/common/PageHero";
import { getAllBlogs, BLOG_CATEGORIES } from "@/data/blogs";
import { BlogListingClient } from "./BlogListingClient";

export const metadata: Metadata = {
  title: "NCR Real Estate Blog & Market Intelligence | Aastha Realators Homes",
  description:
    "Comprehensive guides, micro-market pricing trends, RERA verification check-lists, and investment analysis across Noida Expressway, Greater Noida, Yamuna Expressway & Ghaziabad.",
  keywords: [
    "NCR Real Estate Blog",
    "Noida Expressway Property Guides",
    "Greater Noida West Flats Review",
    "Yamuna Expressway Airport Property",
    "UP RERA verification guide",
    "Aastha Realators Homes property insights",
    "Best sectors in Noida to invest",
  ],
  alternates: {
    canonical: "https://aastharealatorshomes.com/blog",
  },
  openGraph: {
    title: "NCR Real Estate Blog & Market Intelligence | Aastha Realators Homes",
    description:
      "Expert property guides, RERA compliance checks, and pricing trends across Delhi NCR residential corridors.",
    url: "https://aastharealatorshomes.com/blog",
    siteName: "Aastha Realators Homes",
    images: [
      {
        url: "/images/hero-ncr-skyline.jpg",
        width: 1200,
        height: 630,
        alt: "NCR Real Estate Blog - Aastha Realators Homes",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NCR Real Estate Blog & Market Intelligence | Aastha Realators Homes",
    description:
      "Expert property guides, RERA compliance checks, and pricing trends across Delhi NCR residential corridors.",
    images: ["/images/hero-ncr-skyline.jpg"],
  },
};

export default function BlogListingPage() {
  const blogs = getAllBlogs();

  // JSON-LD schema for Blog Collection and Breadcrumb
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://aastharealatorshomes.com/blog/#webpage",
        url: "https://aastharealatorshomes.com/blog",
        name: "NCR Real Estate Blog & Market Intelligence | Aastha Realators Homes",
        description:
          "Comprehensive guides, micro-market pricing trends, RERA verification check-lists, and investment analysis.",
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
            name: "Real Estate Blog",
            item: "https://aastharealatorshomes.com/blog",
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
        {/* Page Hero */}
        <PageHero
          compact
          imageOnMobile
          variant="white"
          breadcrumbs={[
            { name: "Market Blog", url: "/blog" },
          ]}
          eyebrow="NCR REAL ESTATE INTELLIGENCE"
          titlePrefix="Corridor Insights,"
          titleHighlight="Verified Analysis"
          animatedWords={["Market Trends", "RERA Checks", "Price Reports", "Locality Guides"]}
          description="Explore unbiased research reports, sector-by-sector comparisons, and practical homebuyer advisories crafted by NCR real estate consultants."
          imageSrc="/images/hero-ncr-skyline.jpg"
          imageAlt="NCR Real Estate Research and Analysis"
          imagePriority
          primaryCta={{
            label: "Explore Properties",
            href: "/properties",
          }}
          secondaryCta={{
            label: "Compare Corridors",
            href: "/compare",
          }}
        />

        {/* Blog Listing Section */}
        <section className="bg-white py-10 md:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="mb-8">
            <span className="text-xs font-bold tracking-wider text-accent uppercase">
              Curated Research
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Latest Property Guides & Micro-Market Reports
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-3xl">
              Filter articles by corridor or search specific residential sectors to find verified pricing, connectivity data, and possession timelines.
            </p>
          </div>

          <BlogListingClient initialPosts={blogs} categories={BLOG_CATEGORIES} />
        </section>
      </main>

      <Footer />
    </div>
  );
}
