import Image from "next/image";
import Link from "next/link";
import { BlogPost } from "@/data/blogs";
import { IconArrowRight, IconClock } from "@/components/Icons";

interface BlogCardProps {
  post: BlogPost;
  priority?: boolean;
}

export function BlogCard({ post, priority = false }: BlogCardProps) {
  return (
    <article className="card group flex flex-col h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      {/* Cover Image Container */}
      <Link
        href={`/blog/${post.slug}`}
        className="relative block aspect-16/10 w-full overflow-hidden bg-slate-100 dark:bg-slate-800"
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image
          src={post.coverImage}
          alt={post.coverImageAlt || post.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={priority}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-t from-slate-950/60 via-transparent to-transparent opacity-60" />

        <span className="absolute top-3 left-3 inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-primary/90 text-white backdrop-blur-md shadow-xs">
          {post.category}
        </span>
      </Link>

      {/* Card Content */}
      <div className="flex flex-col flex-1 p-5 sm:p-6 justify-between">
        <div>
          {/* Metadata row */}
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-2.5">
            <time dateTime={post.datePublished}>{post.date}</time>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <IconClock className="w-3.5 h-3.5" />
              {post.readTime}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-accent transition-colors">
            <Link href={`/blog/${post.slug}`} className="focus:outline-hidden">
              {post.title}
            </Link>
          </h3>

          {/* Excerpt */}
          <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
            {post.excerpt}
          </p>
        </div>

        {/* Card Footer / CTA */}
        <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
            By {post.author}
          </span>

          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-primary text-white hover:bg-primary-dark transition-colors shadow-xs"
            aria-label={`Read article: ${post.title}`}
          >
            <span>Read Article</span>
            <IconArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
