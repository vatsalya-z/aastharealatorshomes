"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { BlogPost, BlogCategory } from "@/data/blogs";
import { BlogCard } from "@/components/blog/BlogCard";
import { IconSearch, IconFilter, IconArrowRight, IconBuilding } from "@/components/Icons";

interface BlogListingClientProps {
  initialPosts: BlogPost[];
  categories: BlogCategory[];
}

export function BlogListingClient({ initialPosts, categories }: BlogListingClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [displayCount, setDisplayCount] = useState<number>(6);

  // Filter posts based on category and search query
  const filteredPosts = useMemo(() => {
    return initialPosts.filter((post) => {
      const matchesCategory =
        selectedCategory === "all" || post.categorySlug === selectedCategory;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [initialPosts, selectedCategory, searchQuery]);

  const visiblePosts = filteredPosts.slice(0, displayCount);
  const hasMore = displayCount < filteredPosts.length;

  const handleCategorySelect = (slug: string) => {
    setSelectedCategory(slug);
    setDisplayCount(6); // reset pagination when category changes
  };

  const handleLoadMore = () => {
    setDisplayCount((prev) => prev + 6);
  };

  return (
    <div className="space-y-8">
      {/* Category Pills & Search Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        {/* Category Pills Horizontal Scroll */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
          <button
            type="button"
            onClick={() => handleCategorySelect("all")}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              selectedCategory === "all"
                ? "bg-primary text-white shadow-sm"
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
            }`}
          >
            All Insights ({initialPosts.length})
          </button>

          {categories.map((cat) => {
            const count = initialPosts.filter((p) => p.categorySlug === cat.slug).length;
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleCategorySelect(cat.slug)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? "bg-primary text-white shadow-sm"
                    : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative shrink-0 w-full md:w-64">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <IconSearch className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setDisplayCount(6);
            }}
            placeholder="Search guides, sectors..."
            className="w-full pl-9 pr-3 py-2 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-accent focus:border-transparent transition"
          />
        </div>
      </div>

      {/* Corridor Hub Shortcut Banner */}
      {selectedCategory !== "all" && (
        <div className="p-4 rounded-xl bg-accent/10 border border-accent/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-accent uppercase tracking-wider">
              Corridor Hub
            </span>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium">
              Want to see all properties in this micro-market?
            </p>
          </div>
          <Link
            href={`/blog/category/${selectedCategory}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:underline self-start sm:self-center"
          >
            <span>Visit {categories.find((c) => c.slug === selectedCategory)?.name} Hub</span>
            <IconArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Blog Cards Grid */}
      {visiblePosts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {visiblePosts.map((post, idx) => (
            <BlogCard key={post.slug} post={post} priority={idx < 3} />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-800">
          <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
            No market guides found matching your query.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing filters or search by a different locality (e.g. "Noida Expressway", "RERA", "Yamuna").
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setSearchQuery("");
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary-dark transition cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* Load More Button */}
      {hasMore && (
        <div className="pt-6 text-center">
          <button
            type="button"
            onClick={handleLoadMore}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-xl font-bold text-sm text-white bg-primary hover:bg-primary-dark transition-all duration-200 shadow-md hover:shadow-lg cursor-pointer"
          >
            <span>Load More Guides</span>
            <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
              {filteredPosts.length - displayCount} remaining
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
