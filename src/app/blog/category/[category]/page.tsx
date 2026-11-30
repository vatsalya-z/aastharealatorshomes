import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHero } from "@/components/common/PageHero";
import { BlogCard } from "@/components/blog/BlogCard";
import {
  BLOG_CATEGORIES,
  getCategoryBySlug,
  getBlogsByCategory,
} from "@/data/blogs";
import { IconArrowRight, IconBuilding, IconCheckCircle } from "@/components/Icons";

interface CategoryPageProps {
  params: Promise<{
    category: string;
  }>;
}

export async function generateStaticParams() {
  return BLOG_CATEGORIES.map((cat) => ({
    category: cat.slug,
  }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category: categorySlug } = await params;
  const category = getCategoryBySlug(categorySlug);

  if (!category) {
    return {
      title: "Category Not Found | Aastha Realators Homes",
    };
  }

  const canonicalUrl = `https://www.aastharealatorshomes.com/blog/category/${category.slug}`;

  return {
    title: `${category.name} Property Guides & Market Insights | Aastha Realators Homes`,
    description: `${category.description} Read research reports, pricing trends, and verified project reviews.`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${category.name} Real Estate Hub | Aastha Realators Homes`,
      description: category.description,
      url: canonicalUrl,
      siteName: "Aastha Realators Homes",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${category.name} Real Estate Hub | Aastha Realators Homes`,
      description: category.description,
    },
  };
}

export default async function CategoryHubPage({ params }: CategoryPageProps) {
  const { category: categorySlug } = await params;
  const category = getCategoryBySlug(categorySlug);

  if (!category) {
    notFound();
  }

  const posts = getBlogsByCategory(categorySlug);

  // Map category to relevant property filter URL
  const propertyFilterMap: Record<string, string> = {
    "noida-expressway": "/properties?city=Noida",
    "greater-noida-west": "/properties?city=Greater+Noida",
    "greater-noida-east": "/properties?city=Greater+Noida",
    "yamuna-expressway": "/properties?city=Yamuna+Expressway",
    "ghaziabad": "/properties?city=Ghaziabad",
    "buying-guides": "/properties",
  };

  const categoryImageMap: Record<string, string> = {
    "noida-expressway": "/images/loc-noida-expressway.jpg",
    "greater-noida-west": "/images/loc-greater-noida-west.jpg",
    "greater-noida-east": "/images/loc-greater-noida-east.jpg",
    "yamuna-expressway": "/images/loc-yamuna-expressway.jpg",
    "ghaziabad": "/images/loc-ghaziabad.jpg",
    "buying-guides": "/images/properties-hero-showcase.jpg",
  };

  const propertyLink = propertyFilterMap[category.slug] || "/properties";
  const heroImage = categoryImageMap[category.slug] || "/images/hero-ncr-skyline.jpg";

  // JSON-LD schema
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `https://www.aastharealatorshomes.com/blog/category/${category.slug}/#webpage`,
        url: `https://www.aastharealatorshomes.com/blog/category/${category.slug}`,
        name: `${category.name} Guides | Aastha Realators Homes`,
        description: category.description,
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
            name: "Real Estate Blog",
            item: "https://www.aastharealatorshomes.com/blog",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: category.name,
            item: `https://www.aastharealatorshomes.com/blog/category/${category.slug}`,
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
            { name: "Blog", url: "/blog" },
            { name: category.name, url: `/blog/category/${category.slug}` },
          ]}
          eyebrow="CORRIDOR RESEARCH HUB"
          titlePrefix="Insights on"
          titleHighlight={category.name}
          animatedWords={["Market Analysis", "Pricing Matrix", "RERA Status", "Live Inventory"]}
          description={category.description}
          imageSrc={heroImage}
          imageAlt={`${category.name} Properties and Market Guide`}
          imagePriority
          primaryCta={{
            label: `View ${category.name} Listings`,
            href: propertyLink,
          }}
          secondaryCta={{
            label: "All Market Guides",
            href: "/blog",
          }}
        />

        {/* Corridor Context Callout */}
        <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-center md:text-left">
            <div className="space-y-2 flex flex-col items-center md:items-start">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-accent/15 text-accent">
                <IconCheckCircle className="w-3.5 h-3.5" />
                <span>Verified Micro-Market Intelligence</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Looking for residential properties in {category.name}?
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl">
                Compare verified unit sizes, actual builder delivery track records, and UP-RERA registered projects on Aastha Realators Homes.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 shrink-0 w-full md:w-auto">
              <Link
                href={propertyLink}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white bg-primary hover:bg-primary-dark transition-all duration-200 shadow-sm"
              >
                <IconBuilding className="w-4 h-4 text-white" />
                <span>Browse {category.name} Projects</span>
              </Link>
              <Link
                href="/compare"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm border border-slate-300 hover:bg-slate-100 transition"
              >
                <span>Compare Projects</span>
              </Link>
            </div>
          </div>

          {/* Category Posts Grid */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                Published Guides & Articles ({posts.length})
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Articles specifically focused on {category.name} and surrounding sectors.
              </p>
            </div>

            <Link
              href="/blog"
              className="text-xs sm:text-sm font-semibold text-accent hover:underline flex items-center gap-1"
            >
              <span>View All Corridors</span>
              <IconArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {posts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-7">
              {posts.map((post, idx) => (
                <BlogCard key={post.slug} post={post} priority={idx === 0} />
              ))}
            </div>
          ) : (
            <div className="py-12 text-center bg-white rounded-2xl border border-slate-200">
              <p className="text-sm font-semibold text-slate-700">
                New articles for {category.name} are currently being drafted by our research team.
              </p>
              <Link
                href="/blog"
                className="mt-3 inline-block text-xs font-bold text-primary hover:underline"
              >
                Read latest insights across other NCR corridors →
              </Link>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
