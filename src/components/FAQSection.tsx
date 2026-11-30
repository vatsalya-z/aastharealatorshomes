"use client";

import { useId, useState } from "react";
import { IconArrowRight, IconMinus, IconPlus } from "@/components/Icons";

export interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: "What is Aastha Realators Homes?",
    answer:
      "Aastha Realators Homes is a real estate discovery and comparison platform that helps users explore residential properties and make informed property decisions.",
  },
  {
    question: "How can I compare different properties?",
    answer:
      "You can explore available properties and compare important details such as pricing, location, configuration, amenities and other available project information.",
  },
  {
    question: "Which locations are covered by Aastha Realators Homes?",
    answer:
      "Aastha Realators Homes focuses on residential properties across NCR and its surrounding real estate markets. Explore the available locations on the platform.",
  },
  {
    question: "Can I view property details and amenities?",
    answer:
      "Yes. You can explore available property information, including project details, location, configurations, amenities and other listed specifications.",
  },
  {
    question: "How can I get assistance regarding a property?",
    answer:
      "You can contact the Aastha Realators Homes team through the website's contact section to get assistance with your property-related queries.",
  },
  {
    question: "Is Aastha Realators Homes useful for property investors?",
    answer:
      "Yes. The platform helps users evaluate and compare available property options using relevant project information, making property research more convenient.",
  },
];

export function FAQSection() {
  const [openItems, setOpenItems] = useState<number[]>([0]);
  const baseId = useId();

  const toggleItem = (index: number) => {
    setOpenItems((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="ca-reveal border-t border-border bg-bg py-16 sm:py-20 lg:py-24 scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Centered Heading and Subtitle */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="reveal-up text-xs font-semibold tracking-[0.2em] text-accent uppercase">
            Got Questions?
          </p>
          <div className="gold-accent-line reveal" aria-hidden="true" />
          <h2
            id="faq-heading"
            className="reveal-up mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            data-delay="100"
          >
            Frequently Asked Questions
          </h2>
          <p className="reveal-up mt-4 text-base text-muted-foreground sm:text-lg" data-delay="180">
            Everything you need to know about finding and comparing properties
            with Aastha Realators Homes.
          </p>
        </div>

        {/* Accordion List - Single reveal container so child cards never lose visibility on click */}
        <div className="reveal-up mt-10 sm:mt-12 space-y-3.5 sm:space-y-4" data-delay="150">
          {FAQS.map((faq, index) => {
            const isOpen = openItems.includes(index);
            const buttonId = `${baseId}-btn-${index}`;
            const panelId = `${baseId}-panel-${index}`;

            return (
              <div
                key={faq.question}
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
                    onClick={() => toggleItem(index)}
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

                {/* Non-clipping CSS Grid Smooth Expansion */}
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

        {/* Centered CTA Button */}
        <div className="mt-12 text-center">
          <a
            href="#contact"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary text-white border border-accent/40 px-8 py-3.5 text-sm font-bold shadow-md transition-all duration-200 hover:bg-primary-hover hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            style={{ backgroundColor: "#0F2A4A", color: "#FFFFFF" }}
          >
            <span style={{ color: "#FFFFFF" }}>Have More Questions? Contact Us</span>
            <IconArrowRight className="h-4 w-4 text-white" aria-hidden="true" style={{ color: "#FFFFFF" }} />
          </a>
        </div>
      </div>
    </section>
  );
}
