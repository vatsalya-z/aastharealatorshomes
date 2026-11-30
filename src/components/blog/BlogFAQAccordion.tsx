"use client";

import { useId, useState } from "react";
import { BlogFAQ } from "@/data/blogs";
import { IconPlus, IconMinus } from "@/components/Icons";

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
  const baseId = useId();

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  if (!faqs || faqs.length === 0) return null;

  return (
    <section className="my-12 pt-8 border-t border-border/80" aria-label="Frequently Asked Questions">
      <div className="mb-8 text-center sm:text-left">
        <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
          Buyer Advisory FAQ
        </p>
        <div className="gold-accent-line reveal mx-auto sm:mx-0" aria-hidden="true" />
        <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-base text-muted-foreground sm:text-lg max-w-2xl mx-auto sm:mx-0 leading-relaxed">
            {description}
          </p>
        )}
      </div>

      <div className="space-y-3.5 sm:space-y-4">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          const buttonId = `${baseId}-btn-${idx}`;
          const panelId = `${baseId}-panel-${idx}`;

          return (
            <div
              key={idx}
              className={`rounded-2xl border transition-all duration-300 ${
                isOpen
                  ? "border-accent/60 bg-white shadow-md ring-1 ring-accent/20"
                  : "border-border/80 bg-white/90 hover:border-accent/40 hover:bg-white hover:shadow-md"
              }`}
            >
              <h3>
                <button
                  type="button"
                  id={buttonId}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(idx)}
                  className="flex w-full items-center justify-between gap-3 sm:gap-4 px-4 sm:px-6 py-4 sm:py-5 text-left text-base font-semibold text-foreground sm:text-lg transition-colors cursor-pointer focus-visible:outline-accent"
                >
                  <span className="pr-1 sm:pr-2 leading-snug">{faq.question}</span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isOpen
                        ? "bg-primary text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                    style={
                      isOpen
                        ? { backgroundColor: "#0F2A4A", color: "#FFFFFF" }
                        : { backgroundColor: "#f1f5f9", color: "#1e293b" }
                    }
                    aria-hidden="true"
                  >
                    {isOpen ? (
                      <IconMinus className="h-4 w-4 text-white" style={{ color: "#FFFFFF" }} />
                    ) : (
                      <IconPlus className="h-4 w-4 text-slate-700" style={{ color: "#1e293b" }} />
                    )}
                  </span>
                </button>
              </h3>

              {/* Smooth CSS Grid Expansion */}
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="px-4 sm:px-6 pb-5 sm:pb-6 pt-2 text-sm leading-relaxed text-muted-foreground sm:text-base border-t border-border/50">
                    <p>{faq.answer}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
