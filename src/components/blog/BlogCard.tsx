import Image from "next/image";
import Link from "next/link";
import { BlogPost } from "@/data/blogs";
import { FiArrowRight, FiClock } from "react-icons/fi";

interface BlogCardProps {
  post: BlogPost;
  priority?: boolean;
}

export function BlogCard({ post, priority = false }: BlogCardProps) {
  return (
    <article className="card group flex flex-col h-full bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      {/* Cover Image Container */}
      <Link
        href={`/blog/${post.slug}`}
        className="relative block aspect-16/10 w-full overflow-hidden bg-slate-100"
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image
          src={post.coverImage}
          alt={post.coverImageAlt || post.title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
          priority={priority}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-t from-slate-950/70 via-black/20 to-transparent opacity-75" />

        <span className="absolute top-2 left-2 sm:top-3 sm:left-3 inline-flex items-center px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9px] sm:text-xs font-bold tracking-wide bg-primary/95 text-white backdrop-blur-md shadow-xs border border-white/10">
          {post.category}
        </span>
      </Link>

      {/* Card Content */}
      <div className="flex flex-col flex-1 p-2.5 sm:p-5 md:p-6 justify-between gap-2 sm:gap-4 bg-white">
        <div>
          {/* Metadata row (Date & Read time - hidden on mobile to keep card ultra-clean) */}
          <div className="hidden sm:flex items-center gap-3 text-xs text-slate-500 mb-2.5 font-medium">
            <time dateTime={post.datePublished}>{post.date}</time>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <FiClock className="w-3.5 h-3.5 text-accent" />
              {post.readTime}
            </span>
          </div>

          {/* Title - Heading visible on both mobile and desktop */}
          <h3 className="text-xs sm:text-lg md:text-xl font-bold sm:font-extrabold text-slate-900 line-clamp-3 sm:line-clamp-2 leading-snug group-hover:text-accent transition-colors">
            <Link
              href={`/blog/${post.slug}`}
              className="text-slate-900 hover:text-accent transition-colors focus:outline-hidden"
              style={{ color: "#0f172a" }}
            >
              {post.title}
            </Link>
          </h3>

          {/* Excerpt / Description - Hidden on mobile view per user requirement */}
          <p
            className="hidden sm:block mt-2.5 text-sm text-slate-600 line-clamp-2 leading-relaxed"
            style={{ color: "#334155" }}
          >
            {post.excerpt}
          </p>
        </div>

        {/* Card Footer / CTA Button */}
        <div className="pt-2 sm:pt-4 mt-auto border-t border-slate-100 flex items-center justify-between gap-2">
          {/* Author - hidden on mobile */}
          <span className="hidden sm:inline text-xs font-semibold text-slate-500 truncate max-w-[140px]">
            By {post.author}
          </span>

          {/* Button - Clean full-width on mobile card */}
          <Link
            href={`/blog/${post.slug}`}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-bold px-2 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl bg-primary text-white hover:bg-primary-hover active:scale-95 transition-all shadow-xs cursor-pointer text-center"
            style={{ backgroundColor: "#0F2A4A", color: "#FFFFFF" }}
            aria-label={`Read article: ${post.title}`}
          >
            <span style={{ color: "#FFFFFF" }}>Read Article</span>
            <FiArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform group-hover:translate-x-0.5 text-white shrink-0" />
          </Link>
        </div>
      </div>
    </article>
  );
}
