"use client";

import { useState } from "react";
import { BlogFAQ } from "@/data/blogs";
import { IconChevronDown } from "@/components/Icons";

interface BlogFAQAccordionProps {
  faqs: BlogFAQ[];
  title?: string;
  description?: string;
}

export function BlogFAQAccordion({
  faqs,
  title = "Frequently Asked Questions",
  description = "Get answers to common queries regarding this micro-market and investment corridor.",
}: BlogFAQAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  if (!faqs || faqs.length === 0) return null;

  return (
    <section className="my-10 pt-6 border-t border-slate-200 dark:border-slate-800" aria-label="Frequently Asked Questions">
      <div className="mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {title}
        </h2>
        {description && (
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {description}
          </p>
        )}
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/60 transition-colors overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggle(idx)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between p-4 sm:p-5 text-left font-semibold text-slate-900 dark:text-white hover:text-accent dark:hover:text-accent-gold transition-colors gap-4 cursor-pointer"
              >
                <span className="text-sm sm:text-base">{faq.question}</span>
                <span
                  className={`shrink-0 transition-transform duration-200 text-slate-400 ${
                    isOpen ? "rotate-180 text-accent" : ""
                  }`}
                >
                  <IconChevronDown className="w-5 h-5" />
                </span>
              </button>

              {isOpen && (
                <div className="px-4 sm:px-5 pb-5 pt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/50">
                  <p>{faq.answer}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
