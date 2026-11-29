import React from "react";
import Link from "next/link";
import { IconArrowRight } from "@/components/Icons";

export interface RelatedPageItem {
  title: string;
  description: string;
  href: string;
  badge?: string;
}

export function RelatedPages({
  title = "Related Real Estate Resources",
  subtitle = "Explore connected corridors, comparison tools, and regulatory advisory guides.",
  items,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  items: RelatedPageItem[];
  className?: string;
}) {
  if (!items || items.length === 0) return null;

  return (
    <section
      aria-label="Related Internal Resources"
      className={`rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-xs ${className}`}
    >
      <div className="text-center max-w-xl mx-auto mb-6">
        <h3 className="text-lg sm:text-xl font-bold text-foreground">
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            {subtitle}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex flex-col justify-between rounded-2xl border border-border bg-bg p-4 transition-all duration-200 hover:border-accent hover:bg-surface hover:shadow-xs"
          >
            <div>
              {item.badge && (
                <span className="inline-block rounded-full bg-accent/15 px-2.5 py-0.5 text-[10px] font-bold text-accent uppercase tracking-wider mb-2">
                  {item.badge}
                </span>
              )}
              <h4 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                {item.title}
              </h4>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                {item.description}
              </p>
            </div>

            <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-primary group-hover:text-accent transition-colors">
              <span>Explore</span>
              <IconArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
