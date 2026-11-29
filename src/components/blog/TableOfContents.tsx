"use client";

import { useEffect, useState } from "react";

interface TableOfContentsProps {
  items: { id: string; title?: string; label?: string }[];
}

export function TableOfContents({ items }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    if (!items || items.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-80px 0% -60% 0%",
        threshold: 0,
      }
    );

    items.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [items]);

  if (!items || items.length === 0) return null;

  return (
    <nav
      aria-label="Table of contents"
      className="mb-8 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs"
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="w-1.5 h-4 bg-accent rounded-full" />
        <h2 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-wider text-xs">
          Table of Contents
        </h2>
      </div>

      <ol className="space-y-2 text-sm">
        {items.map((item, idx) => {
          const isActive = activeId === item.id;
          return (
            <li key={item.id} className="flex items-start gap-2.5">
              <span className="text-xs font-semibold text-slate-400 mt-0.5 w-4 shrink-0">
                {idx + 1}.
              </span>
              <a
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  const target = document.getElementById(item.id);
                  if (target) {
                    target.scrollIntoView({ behavior: "smooth", block: "start" });
                    setActiveId(item.id);
                  }
                }}
                className={`transition-colors hover:text-accent ${
                  isActive
                    ? "font-semibold text-accent dark:text-accent-gold"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {item.title || item.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
