"use client";

import { useEffect, useState } from "react";
import { FiList, FiChevronRight } from "react-icons/fi";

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
        rootMargin: "-90px 0% -60% 0%",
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
      className="mb-8 p-5 sm:p-6 rounded-2xl border border-slate-200/90 bg-linear-to-b from-slate-50 to-white shadow-xs"
    >
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-200/80 mb-4">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-4 bg-accent rounded-full" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
            <FiList className="w-4 h-4 text-accent" />
            <span>Article Directory & Quick Jump</span>
          </h2>
        </div>
        <span className="text-[11px] font-semibold text-slate-500 bg-slate-200/70 px-2 py-0.5 rounded-full">
          {items.length} Key Topics
        </span>
      </div>

      <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
        {items.map((item, idx) => {
          const isActive = activeId === item.id;
          return (
            <li key={item.id}>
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
                className={`group flex items-start gap-2.5 p-2.5 rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? "bg-primary text-white shadow-xs font-semibold"
                    : "text-slate-700 hover:text-primary hover:bg-slate-100 font-medium"
                }`}
              >
                <span
                  className={`text-xs font-bold shrink-0 mt-0.5 px-1.5 py-0.5 rounded-md transition-colors ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-slate-200/80 text-slate-600 group-hover:bg-primary group-hover:text-white"
                  }`}
                >
                  {(idx + 1).toString().padStart(2, "0")}
                </span>
                <span className="text-xs sm:text-sm line-clamp-1 leading-snug flex-1">
                  {item.title || item.label}
                </span>
                <FiChevronRight
                  className={`w-3.5 h-3.5 mt-0.5 shrink-0 transition-transform ${
                    isActive ? "text-white" : "text-slate-400 group-hover:translate-x-0.5"
                  }`}
                />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
