"use client";

import { useState } from "react";
import { BlogPost, BlogCategory } from "@/data/blogs";
import { BlogCard } from "@/components/blog/BlogCard";
import { FiArrowRight } from "react-icons/fi";

interface BlogListingClientProps {
  initialPosts: BlogPost[];
  categories?: BlogCategory[];
}

export function BlogListingClient({ initialPosts }: BlogListingClientProps) {
  const [displayCount, setDisplayCount] = useState<number>(6);

  const visiblePosts = initialPosts.slice(0, displayCount);
  const hasMore = displayCount < initialPosts.length;

  const handleLoadMore = () => {
    setDisplayCount((prev) => prev + 6);
  };

  return (
    <div className="space-y-8">
      {/* Blog Cards Grid (2-column on mobile, 3-column on desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-7">
        {visiblePosts.map((post, idx) => (
          <BlogCard key={post.slug} post={post} priority={idx < 3} />
        ))}
      </div>

      {/* Centered Load More Button */}
      {hasMore && (
        <div className="pt-6 text-center flex justify-center">
          <button
            type="button"
            onClick={handleLoadMore}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full font-bold text-xs sm:text-sm text-white bg-primary hover:bg-primary-hover transition-all duration-200 shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
          >
            <span>Load More Guides</span>
            <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full font-semibold">
              {initialPosts.length - displayCount} remaining
            </span>
            <FiArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
