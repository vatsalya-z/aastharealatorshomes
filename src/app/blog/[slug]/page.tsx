import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  getAllBlogs,
  getBlogBySlug,
  BLOG_POSTS,
  BlogPost,
} from "@/data/blogs";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { MarkdownArticleContent } from "@/components/blog/MarkdownArticleContent";
import { RelatedPropertiesWidget } from "@/components/blog/RelatedPropertiesWidget";
import { BlogFAQAccordion } from "@/components/blog/BlogFAQAccordion";
import { BlogEnquiryForm } from "@/components/blog/BlogEnquiryForm";
import { BlogCard } from "@/components/blog/BlogCard";
import {
  IconArrowRight,
  IconClock,
  IconBuilding,
  IconCheckCircle,
  IconShieldCheck,
  IconCompare,
} from "@/components/Icons";

interface BlogPostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogBySlug(slug);

  if (!post) {
    return {
      title: "Article Not Found | Aastha Realators Homes",
    };
  }

  const canonicalUrl = `https://aastharealatorshomes.com/blog/${post.slug}`;

  return {
    title: post.metaTitle || `${post.title} | Aastha Realators Homes`,
    description: post.metaDescription || post.excerpt,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt,
      url: canonicalUrl,
      siteName: "Aastha Realators Homes",
      type: "article",
      publishedTime: post.datePublished,
      modifiedTime: post.dateModified,
      authors: [post.author],
      images: [
        {
          url: post.coverImage.startsWith("http")
            ? post.coverImage
            : `https://aastharealatorshomes.com${post.coverImage}`,
          width: 1200,
          height: 630,
          alt: post.coverImageAlt || post.title,
        },
      ],
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt,
      images: [
        post.coverImage.startsWith("http")
          ? post.coverImage
          : `https://aastharealatorshomes.com${post.coverImage}`,
      ],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);

  if (!post) {
    notFound();
  }

  // Find related blog posts
  const relatedPosts: BlogPost[] = (post.relatedBlogSlugs || [])
    .map((s) => getBlogBySlug(s))
    .filter((p): p is BlogPost => p !== undefined)
    .slice(0, 3);

  // If not enough related posts, fallback to same category posts
  if (relatedPosts.length < 2) {
    const fallbackPosts = getAllBlogs()
      .filter((p) => p.slug !== post.slug && p.categorySlug === post.categorySlug)
      .slice(0, 3 - relatedPosts.length);
    relatedPosts.push(...fallbackPosts);
  }

  // Build JSON-LD structured data
  const canonicalUrl = `https://aastharealatorshomes.com/blog/${post.slug}`;
  const fullCoverImageUrl = post.coverImage.startsWith("http")
    ? post.coverImage
    : `https://aastharealatorshomes.com${post.coverImage}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${canonicalUrl}#article`,
        isPartOf: {
          "@type": "WebPage",
          "@id": canonicalUrl,
          url: canonicalUrl,
          name: post.title,
        },
        headline: post.title,
        description: post.metaDescription || post.excerpt,
        image: fullCoverImageUrl,
        datePublished: post.datePublished,
        dateModified: post.dateModified,
        author: {
          "@type": "Organization",
          name: post.author || "Aastha Realators Research Desk",
          url: "https://aastharealatorshomes.com",
        },
        publisher: {
          "@type": "Organization",
          name: "Aastha Realators Homes",
          url: "https://aastharealatorshomes.com",
          logo: {
            "@type": "ImageObject",
            url: "https://aastharealatorshomes.com/brand/logo-dark.svg",
          },
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": canonicalUrl,
        },
        articleSection: post.category,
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
          {
            "@type": "ListItem",
            position: 3,
            name: post.category,
            item: `https://aastharealatorshomes.com/blog/category/${post.categorySlug}`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: post.title,
            item: canonicalUrl,
          },
        ],
      },
      ...(post.faqs && post.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: post.faqs.map((faq) => ({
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

      <main className="flex-1 pt-14 sm:pt-16 lg:pt-[76px]">
        {/* Breadcrumb Navigation Bar */}
        <div className="border-b border-slate-200 bg-slate-50 py-3.5 px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="max-w-7xl mx-auto flex items-center text-xs text-slate-500 overflow-x-auto whitespace-nowrap">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <span className="mx-2 text-slate-400">/</span>
            <Link href="/blog" className="hover:text-primary transition-colors">Blog</Link>
            <span className="mx-2 text-slate-400">/</span>
            <Link href={`/blog/category/${post.categorySlug}`} className="hover:text-primary transition-colors">{post.category}</Link>
            <span className="mx-2 text-slate-400">/</span>
            <span className="text-slate-800 font-medium truncate max-w-xs">{post.title}</span>
          </nav>
        </div>

        {/* Hero Section */}
        <header className="relative bg-white text-slate-900 py-10 sm:py-14 border-b border-slate-100">
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
            {/* Category Pill */}
            <div>
              <Link
                href={`/blog/category/${post.categorySlug}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide bg-accent/15 border border-accent/30 text-accent hover:bg-accent/25 transition-colors"
              >
                <span>{post.category}</span>
              </Link>
            </div>

            {/* Title (H1) */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              {post.title}
            </h1>

            {/* Metadata Bar */}
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm text-slate-600 pt-1">
              <span className="font-semibold text-slate-800">
                By {post.author}
              </span>
              <span>•</span>
              <time dateTime={post.datePublished}>{post.date}</time>
              <span>•</span>
              <span className="inline-flex items-center gap-1.5">
                <IconClock className="w-4 h-4 text-accent" />
                {post.readTime}
              </span>
            </div>
          </div>
        </header>

        {/* Hero Cover Image Container */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 sm:mt-8 relative z-10">
          <div className="relative aspect-16/9 sm:aspect-16/8 w-full rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-slate-100">
            <Image
              src={post.coverImage}
              alt={post.coverImageAlt || post.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1000px"
              className="object-cover"
            />
          </div>
        </div>

        {/* 2-Column Article Body Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left Column (Content, TOC, FAQ, Related Properties) - 8 cols (~67%) */}
            <article className="lg:col-span-8 min-w-0">
              {/* Excerpt Lead In */}
              <div className="p-5 sm:p-6 mb-8 rounded-2xl border-l-4 border-accent bg-amber-500/10 text-slate-800 font-medium text-base sm:text-lg leading-relaxed">
                {post.excerpt}
              </div>

              {/* Table of Contents */}
              {post.tableOfContents && post.tableOfContents.length > 0 && (
                <TableOfContents items={post.tableOfContents} />
              )}

              {/* Main Markdown Body */}
              <MarkdownArticleContent
                content={post.content}
                tableOfContents={post.tableOfContents}
              />

              {/* Related Properties Widget */}
              {post.relatedPropertySlugs && post.relatedPropertySlugs.length > 0 && (
                <RelatedPropertiesWidget
                  propertySlugs={post.relatedPropertySlugs}
                  title={`Key ${post.category} Projects Analyzed`}
                  subtitle="Explore detailed floor plans, UP-RERA numbers, and current unit availability:"
                />
              )}

              {/* Internal Corridor & Comparison Callouts */}
              <div className="my-10 p-6 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="space-y-1">
                  <h3 className="font-bold text-lg text-slate-900">
                    Need to compare multiple projects side-by-side?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Use our interactive comparison tool to contrast carpet areas, prices, and tower densities.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link
                    href="/compare"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs bg-primary text-white hover:bg-primary-hover transition-colors shadow-xs"
                  >
                    <IconCompare className="w-4 h-4 text-white" />
                    <span>Compare Now</span>
                  </Link>
                  <Link
                    href={`/blog/category/${post.categorySlug}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold text-xs border border-slate-300 hover:bg-slate-100 text-slate-700 transition-colors"
                  >
                    <span>More {post.category} Guides</span>
                  </Link>
                </div>
              </div>

              {/* FAQ Accordion */}
              {post.faqs && post.faqs.length > 0 && (
                <BlogFAQAccordion
                  faqs={post.faqs}
                  title={`${post.category} FAQs & Buyer Queries`}
                  description="Verified answers to common legal, pricing, and infrastructure questions:"
                />
              )}

              {/* Author Bio Box */}
              <div className="my-10 p-6 rounded-2xl border border-slate-200 bg-white flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0 text-base">
                  AR
                </div>
                <div>
                  <h4 className="font-bold text-base text-slate-900">
                    {post.author}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Senior research desk at Aastha Realators Homes specializing in NCR master plans, UP RERA regulatory compliance, and residential property valuation across Noida, Greater Noida, Yamuna Expressway & Ghaziabad.
                  </p>
                </div>
              </div>
            </article>

            {/* Right Column (Sticky Enquiry Form & Trust Badges) - 4 cols (~33%) */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="sticky top-24 space-y-6">
                <BlogEnquiryForm
                  defaultLocation={post.category}
                  articleTitle={post.title}
                />

                {/* Trust & Guarantee Card */}
                <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Why Trust Aastha Realators Homes?
                  </h4>
                  <ul className="space-y-2.5 text-xs text-slate-700">
                    <li className="flex items-start gap-2">
                      <IconShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span><strong>UP-RERA Registered Advisory</strong> with verified registration numbers.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <IconCheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span><strong>Zero Brokerage</strong> on direct developer launches and primary units.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <IconBuilding className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span><strong>Free Site Visits</strong> with complimentary cab pickup across Delhi NCR.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </aside>
          </div>

          {/* Related Articles Grid */}
          {relatedPosts.length > 0 && (
            <div className="mt-16 pt-12 border-t border-slate-200">
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-accent">
                    Continue Reading
                  </span>
                  <h3 className="text-2xl font-bold text-slate-900 mt-1">
                    Related NCR Property Guides
                  </h3>
                </div>
                <Link
                  href="/blog"
                  className="text-xs sm:text-sm font-semibold text-accent hover:underline flex items-center gap-1"
                >
                  <span>All Guides</span>
                  <IconArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {relatedPosts.map((rPost) => (
                  <BlogCard key={rPost.slug} post={rPost} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
