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
  FiArrowRight,
  FiClock,
  FiCalendar,
  FiCheckCircle,
  FiShield,
  FiHome,
  FiLayers,
  FiTrendingUp,
  FiAward,
  FiPhoneCall,
  FiMapPin,
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa6";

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

  const canonicalUrl = `https://www.aastharealatorshomes.com/blog/${post.slug}`;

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
            : `https://www.aastharealatorshomes.com${post.coverImage}`,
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
          : `https://www.aastharealatorshomes.com${post.coverImage}`,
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

  // Fallback to same category posts if needed
  if (relatedPosts.length < 2) {
    const fallbackPosts = getAllBlogs()
      .filter((p) => p.slug !== post.slug && p.categorySlug === post.categorySlug)
      .slice(0, 3 - relatedPosts.length);
    relatedPosts.push(...fallbackPosts);
  }

  // JSON-LD structured data
  const canonicalUrl = `https://www.aastharealatorshomes.com/blog/${post.slug}`;
  const fullCoverImageUrl = post.coverImage.startsWith("http")
    ? post.coverImage
    : `https://www.aastharealatorshomes.com${post.coverImage}`;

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
          name: post.author || "Aastha Realators Advisory Desk",
          url: "https://www.aastharealatorshomes.com",
        },
        publisher: {
          "@type": "Organization",
          name: "Aastha Realators Homes",
          url: "https://www.aastharealatorshomes.com",
          logo: {
            "@type": "ImageObject",
            url: "https://www.aastharealatorshomes.com/images/logo.png",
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
            name: post.category,
            item: `https://www.aastharealatorshomes.com/blog/category/${post.categorySlug}`,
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

  const whatsappInquiryUrl = `https://wa.me/919891321123?text=${encodeURIComponent(
    `Hello Aastha Realators! I am reading "${post.title}". Please send me the latest price list, floor plans, and verified project details for ${post.category}.`
  )}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between selection:bg-accent/30 selection:text-slate-900">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="flex-1">
        {/* Luxury Hero Section */}
        <section className="relative bg-linear-to-b from-[#081320] via-[#0F2A4A] to-[#0A1A2E] text-white pt-24 sm:pt-28 pb-16 sm:pb-20 overflow-hidden">
          {/* Animated Ambient Glow Orbs */}
          <div className="hero-circle-1 opacity-25 pointer-events-none" />
          <div className="hero-circle-2 opacity-20 pointer-events-none" />
          <div className="hero-circle-3 opacity-15 pointer-events-none" />

          {/* Radial Light Texture */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(212,160,23,0.18),rgba(255,255,255,0))] pointer-events-none" />

          <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            {/* Integrated Breadcrumbs Bar */}
            <div className="flex justify-center">
              <nav
                aria-label="Breadcrumb"
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs text-slate-300 overflow-x-auto max-w-full"
              >
                <Link href="/" className="hover:text-accent transition-colors flex items-center gap-1">
                  <FiHome className="w-3.5 h-3.5" />
                  <span>Home</span>
                </Link>
                <span className="text-white/40">/</span>
                <Link href="/blog" className="hover:text-accent transition-colors">
                  Guides
                </Link>
                <span className="text-white/40">/</span>
                <Link
                  href={`/blog/category/${post.categorySlug}`}
                  className="hover:text-accent transition-colors font-medium text-white/90"
                >
                  {post.category}
                </Link>
              </nav>
            </div>

            {/* Category Pill with RERA Seal */}
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase bg-accent/20 border border-accent/40 text-accent backdrop-blur-md shadow-xs">
                <FiShield className="w-3.5 h-3.5" />
                <span>UP-RERA Verified Research</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 border border-white/15 text-slate-200">
                <FiMapPin className="w-3.5 h-3.5 text-accent" />
                <span>{post.category}</span>
              </span>
            </div>

            {/* Title (H1) */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight max-w-4xl mx-auto drop-shadow-xs">
              {post.title}
            </h1>

            {/* Subtitle / Excerpt Lead */}
            <p className="text-slate-200 text-sm sm:text-base md:text-lg max-w-3xl mx-auto leading-relaxed">
              {post.excerpt}
            </p>

            {/* Author & Metadata Pill Row */}
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm text-slate-300 pt-2 border-t border-white/10">
              <div className="inline-flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-accent/25 border border-accent/50 text-accent font-bold text-xs flex items-center justify-center">
                  AR
                </div>
                <span className="font-semibold text-white">
                  By {post.author}
                </span>
              </div>
              <span className="text-white/40">•</span>
              <div className="inline-flex items-center gap-1.5">
                <FiCalendar className="w-4 h-4 text-accent" />
                <time dateTime={post.datePublished}>{post.date}</time>
              </div>
              <span className="text-white/40">•</span>
              <div className="inline-flex items-center gap-1.5">
                <FiClock className="w-4 h-4 text-accent" />
                <span>{post.readTime}</span>
              </div>
            </div>

            {/* Quick Navigation Jump Buttons */}
            <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#enquiry-desk"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-accent text-slate-950 hover:bg-accent-hover transition-all shadow-md active:scale-95"
              >
                <FiPhoneCall className="w-3.5 h-3.5" />
                <span>Request Corridor Price Sheet</span>
              </a>
              <a
                href="#featured-projects"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all active:scale-95"
              >
                <FiLayers className="w-3.5 h-3.5 text-accent" />
                <span>View Analyzed Projects</span>
              </a>
            </div>
          </div>
        </section>

        {/* Hero Cover Image with Glassmorphism Framing */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-14 relative z-20">
          <div className="relative aspect-16/9 sm:aspect-21/9 w-full rounded-3xl overflow-hidden shadow-2xl border-2 border-white/20 bg-slate-900 group">
            <Image
              src={post.coverImage}
              alt={post.coverImageAlt || post.title}
              fill
              priority
              sizes="(max-width: 1200px) 100vw, 1100px"
              className="object-cover group-hover:scale-102 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-linear-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />

            {/* Photo Caption Badge */}
            <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 right-3 sm:right-4 flex items-center justify-between text-xs text-slate-200">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[11px] font-medium truncate">
                <FiMapPin className="w-3 h-3 text-accent shrink-0" />
                <span className="truncate">{post.coverImageAlt || `${post.category} Master Corridor View`}</span>
              </span>
              <span className="hidden sm:inline-flex px-3 py-1 rounded-full bg-primary/80 backdrop-blur-md text-[11px] font-semibold text-white border border-white/10">
                Zero Brokerage Advisory
              </span>
            </div>
          </div>

          {/* Corridor Executive Fast Facts Bar */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-sm text-center">
            <div className="p-2 sm:p-3">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Micro-Market
              </div>
              <div className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5 truncate">
                {post.category}
              </div>
            </div>
            <div className="p-2 sm:p-3 border-l border-slate-100">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Price Benchmarks
              </div>
              <div className="text-sm sm:text-base font-extrabold text-accent mt-0.5">
                ₹1.35 Cr – ₹3.70 Cr
              </div>
            </div>
            <div className="p-2 sm:p-3 border-l border-slate-100">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Key Transit
              </div>
              <div className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5 truncate">
                Aqua Metro & 130m Rd
              </div>
            </div>
            <div className="p-2 sm:p-3 border-l border-slate-100">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                RERA Advisory
              </div>
              <div className="text-sm sm:text-base font-extrabold text-emerald-600 mt-0.5 flex items-center justify-center gap-1">
                <FiCheckCircle className="w-3.5 h-3.5" />
                <span>100% Verified</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-Column Article Body Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Left Column (Content, TOC, FAQ, Related Properties) - 8 cols */}
            <article className="lg:col-span-8 min-w-0">
              {/* Executive Summary Briefing Card */}
              <div className="p-6 sm:p-7 mb-10 rounded-3xl border-l-4 border-accent bg-linear-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-200/60 shadow-xs">
                <div className="flex items-center gap-2 mb-3">
                  <FiAward className="w-4 h-4 text-accent" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Executive Summary & Key Takeaways
                  </span>
                </div>
                <p className="text-slate-800 font-medium text-base sm:text-lg leading-relaxed">
                  {post.excerpt}
                </p>
                <div className="mt-4 pt-3.5 border-t border-amber-200/50 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700">
                  <span className="flex items-center gap-1 text-emerald-700">
                    <FiCheckCircle className="w-3.5 h-3.5" /> High Rental Yield Potential
                  </span>
                  <span className="flex items-center gap-1 text-primary">
                    <FiTrendingUp className="w-3.5 h-3.5 text-accent" /> Metro Transit Capital Appreciation
                  </span>
                </div>
              </div>

              {/* Table of Contents */}
              {post.tableOfContents && post.tableOfContents.length > 0 && (
                <div id="article-directory">
                  <TableOfContents items={post.tableOfContents} />
                </div>
              )}

              {/* Main Markdown Body */}
              <MarkdownArticleContent
                content={post.content}
                tableOfContents={post.tableOfContents}
              />

              {/* Related Properties Widget */}
              {post.relatedPropertySlugs && post.relatedPropertySlugs.length > 0 && (
                <div id="featured-projects">
                  <RelatedPropertiesWidget
                    propertySlugs={post.relatedPropertySlugs}
                    title={`Key ${post.category} Projects Analyzed`}
                    subtitle="Explore detailed floor plans, UP-RERA numbers, and current unit availability:"
                  />
                </div>
              )}

              {/* Interactive Comparison Callout Banner */}
              <div className="my-12 p-7 sm:p-8 rounded-3xl bg-linear-to-r from-[#0F2A4A] to-[#163A63] text-white shadow-lg border border-accent/30 relative overflow-hidden">
                <div className="hero-circle-1 !w-40 !h-40 -top-12 -right-12 opacity-25 pointer-events-none" />
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 text-center sm:text-left">
                  <div className="space-y-2 max-w-xl flex flex-col items-center sm:items-start">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-accent/25 text-accent text-xs font-bold tracking-wide uppercase">
                      <FiLayers className="w-3.5 h-3.5" /> Unbiased Project Comparison
                    </span>
                    <h3 className="font-extrabold text-xl sm:text-2xl text-white tracking-tight">
                      Confused between Sector 1, 10, 12, or 16B?
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      Compare carpet area efficiency, builder track records, delivery timelines, and density per acre with our side-by-side NCR project comparator.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 shrink-0 w-full sm:w-auto">
                    <Link
                      href="/compare"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-xs bg-accent text-slate-950 hover:bg-accent-hover active:scale-95 transition-all shadow-md cursor-pointer"
                    >
                      <FiLayers className="w-4 h-4 text-slate-950" />
                      <span>Launch Comparator</span>
                    </Link>
                    <Link
                      href={`/blog/category/${post.categorySlug}`}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold text-xs bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors"
                    >
                      <span>More {post.category} Guides</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* FAQ Accordion */}
              {post.faqs && post.faqs.length > 0 && (
                <BlogFAQAccordion
                  faqs={post.faqs}
                  title={`${post.category} FAQs & Buyer Queries`}
                  description="Verified answers to common legal, pricing, and infrastructure questions regarding this corridor:"
                />
              )}

              {/* Senior Analyst Credential Box */}
              <div className="my-12 p-6 sm:p-7 rounded-3xl border border-slate-200 bg-white shadow-xs flex flex-col sm:flex-row items-start gap-5">
                <div className="w-14 h-14 rounded-2xl bg-primary text-accent font-extrabold text-xl flex items-center justify-center shrink-0 border border-accent/30 shadow-xs">
                  AR
                </div>
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-extrabold text-lg text-slate-900">
                      {post.author}
                    </h4>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                      UP-RERA Certified Research
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Senior research desk at Aastha Realators Homes specializing in NCR master plans, UP RERA regulatory compliance, and residential property valuation across Noida, Greater Noida, Yamuna Expressway & Ghaziabad.
                  </p>
                  <div className="pt-2 flex items-center gap-4 text-xs font-semibold text-primary">
                    <span>Advisory Helpline: +91 98913 21123</span>
                    <span>•</span>
                    <span>Zero Brokerage Guarantee</span>
                  </div>
                </div>
              </div>
            </article>

            {/* Right Column (Sticky Advisory Form & Trust Badges) - 4 cols */}
            <aside className="lg:col-span-4 space-y-6" id="enquiry-desk">
              <div className="sticky top-24 space-y-6">
                <BlogEnquiryForm
                  defaultLocation={post.category}
                  articleTitle={post.title}
                />

                {/* Trust & Guarantee Card */}
                <div className="p-6 rounded-3xl border border-slate-200 bg-white shadow-xs space-y-4">
                  <div className="flex items-center gap-2">
                    <FiShield className="w-4 h-4 text-accent" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      Why Trust Aastha Realators?
                    </h4>
                  </div>
                  <ul className="space-y-3.5 text-xs text-slate-700">
                    <li className="flex items-start gap-2.5">
                      <FiCheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span><strong>UP-RERA Registered Advisory</strong> with verified promoter registration numbers.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <FiCheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span><strong>Zero Brokerage</strong> on all direct developer launches and primary residences.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <FiCheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span><strong>Free Site Visits</strong> with complimentary AC cab pickup and drop across Delhi NCR.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <FiCheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span><strong>Dedicated Relationship Manager</strong> from inquiry through possession and registration.</span>
                    </li>
                  </ul>
                </div>

                {/* Direct Consultation Card */}
                <div className="p-6 rounded-3xl bg-linear-to-br from-slate-900 to-primary text-white space-y-3 shadow-md">
                  <h4 className="font-bold text-base text-white">
                    Need Immediate Advice?
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Speak directly with our senior corridor analyst regarding price negotiations, payment plans, or site visits.
                  </p>
                  <div className="pt-2 flex flex-col gap-2.5">
                    <a
                      href="tel:+919891321123"
                      className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-accent text-slate-950 hover:bg-accent-hover transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                    >
                      <FiPhoneCall className="w-3.5 h-3.5" />
                      <span>Call +91 98913 21123</span>
                    </a>
                    <a
                      href={whatsappInquiryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                    >
                      <FaWhatsapp className="w-3.5 h-3.5 text-white" />
                      <span>Chat on WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Related Articles Grid */}
          {relatedPosts.length > 0 && (
            <div className="mt-20 pt-14 border-t border-slate-200">
              <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-center sm:text-left">
                <div className="flex flex-col items-center sm:items-start">
                  <span className="text-xs font-bold uppercase tracking-wider text-accent flex items-center gap-1.5">
                    <FiTrendingUp className="w-3.5 h-3.5" />
                    Continue Reading
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 tracking-tight">
                    Related NCR Property Guides
                  </h3>
                </div>
                <div className="flex justify-center sm:justify-start">
                  <Link
                    href="/blog"
                    className="text-xs sm:text-sm font-bold text-primary hover:text-accent flex items-center gap-1 transition-colors"
                  >
                    <span>Explore All Guides</span>
                    <FiArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-8">
                {relatedPosts.map((rPost) => (
                  <BlogCard key={rPost.slug} post={rPost} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Mobile Floating Action Bottom Bar */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5 shadow-2xl flex items-center gap-2.5">
          <a
            href="tel:+919891321123"
            className="flex-1 py-2.5 px-3 rounded-xl font-bold text-xs text-white bg-primary hover:bg-primary-hover flex items-center justify-center gap-1.5 shadow-xs"
          >
            <FiPhoneCall className="w-3.5 h-3.5" />
            <span>Call Advisory</span>
          </a>
          <a
            href={whatsappInquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-2.5 px-3 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center gap-1.5 shadow-xs"
          >
            <FaWhatsapp className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </a>
          <a
            href="#enquiry-desk"
            className="flex-1 py-2.5 px-3 rounded-xl font-bold text-xs text-slate-950 bg-accent hover:bg-accent-hover flex items-center justify-center gap-1.5 shadow-xs"
          >
            <span>Price Sheet</span>
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}
