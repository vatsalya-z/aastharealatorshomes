"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  IconArrowRight,
  IconCheckCircle,
  IconChevronLeft,
  IconChevronRight,
  IconMapPin,
  IconQuote,
  IconStar,
} from "@/components/Icons";
import { VERIFIED_TESTIMONIALS } from "@/data/homepage";

export function TestimonialsSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // Responsive cards per view
  useEffect(() => {
    const updateCardsPerView = () => {
      if (window.innerWidth >= 1024) {
        setCardsPerView(3);
      } else if (window.innerWidth >= 640) {
        setCardsPerView(2);
      } else {
        setCardsPerView(1);
      }
    };

    updateCardsPerView();
    window.addEventListener("resize", updateCardsPerView, { passive: true });
    return () => window.removeEventListener("resize", updateCardsPerView);
  }, []);

  const totalReviews = VERIFIED_TESTIMONIALS.length;
  const maxIndex = Math.max(0, totalReviews - cardsPerView);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  useEffect(() => {
    if (isPaused || maxIndex === 0) return;
    const interval = setInterval(() => {
      nextSlide();
    }, 5500);

    return () => clearInterval(interval);
  }, [isPaused, maxIndex, nextSlide]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 45;

    if (distance > minSwipeDistance) {
      nextSlide();
    } else if (distance < -minSwipeDistance) {
      prevSlide();
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  const safeCurrentIndex = Math.min(currentIndex, maxIndex);

  return (
    <section
      id="testimonials"
      aria-label="Customer Reviews and Testimonials"
      className="ca-reveal border-t border-border bg-bg py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="reveal-up inline-block rounded-full border border-primary/20 bg-primary/10 px-4 py-1 text-xs font-semibold tracking-widest text-primary uppercase">
            Customer Reviews
          </span>
          <div className="gold-accent-line reveal" aria-hidden="true" />
          <h2 className="reveal-up mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl" data-delay="100">
            Trusted by Homebuyers Across NCR
          </h2>
          <p className="reveal-up mt-4 text-base text-muted-foreground sm:text-lg" data-delay="180">
            Real experiences from families and investors who explored, compared, and secured their dream properties with Aastha Realators Homes.
          </p>
        </div>

        <div
          className="relative mt-8 sm:mt-12 lg:mt-16"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="overflow-hidden px-1 py-2 sm:py-4">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{
                transform: `translateX(-${safeCurrentIndex * (100 / cardsPerView)}%)`,
              }}
            >
              {VERIFIED_TESTIMONIALS.map((review) => (
                <div
                  key={review.id}
                  className="w-full shrink-0 px-2 sm:px-3.5"
                  style={{ width: `${100 / cardsPerView}%` }}
                >
                  <article className="card group flex h-full flex-col justify-between p-5 sm:p-7 lg:p-8 shadow-sm">
                    <div>
                      <div className="flex items-start justify-between gap-2.5 sm:gap-3">
                        <div className="flex items-center gap-3 sm:gap-3.5">
                          <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-primary font-display text-sm sm:text-base font-bold text-accent shadow-xs ring-2 ring-border">
                            {review.initials}
                          </div>
                          <div>
                            <h3 className="text-sm sm:text-base font-bold text-foreground">
                              {review.name}
                            </h3>
                            {review.role && (
                              <p className="text-[11px] sm:text-xs font-medium text-primary">
                                {review.role}
                              </p>
                            )}
                          </div>
                        </div>

                        {review.verified && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-best-text/30 bg-best-bg px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-[11px] font-semibold text-best-text shadow-xs shrink-0">
                            <IconCheckCircle
                              className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-best-text"
                              aria-hidden="true"
                            />
                            Verified
                          </span>
                        )}
                      </div>

                      <div className="mt-3.5 sm:mt-4 flex items-center gap-1">
                        {Array.from({ length: review.rating || 5 }).map((_, i) => (
                          <IconStar
                            key={i}
                            className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-accent"
                            aria-hidden="true"
                          />
                        ))}
                        <span className="ml-1 sm:ml-1.5 text-[11px] sm:text-xs font-bold text-foreground/80">
                          5.0 / 5.0
                        </span>
                      </div>

                      <blockquote className="relative mt-3.5 sm:mt-4 rounded-xl sm:rounded-2xl border border-border bg-bg p-3.5 sm:p-5 text-xs sm:text-sm leading-relaxed text-text shadow-xs">
                        <IconQuote
                          className="absolute -top-2.5 -left-1.5 sm:-top-3 sm:-left-2 h-5 w-5 sm:h-7 sm:w-7 text-accent/30"
                          aria-hidden="true"
                        />
                        <p className="relative z-10 italic">
                          &ldquo;{review.quote}&rdquo;
                        </p>
                      </blockquote>
                    </div>

                    <div className="mt-4 sm:mt-6 flex items-center gap-1.5 sm:gap-2 border-t border-border pt-3 sm:pt-4 text-[11px] sm:text-xs font-medium text-muted-foreground">
                      <IconMapPin
                        className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        <strong className="font-semibold text-foreground">
                          {review.project}
                        </strong>{" "}
                        · {review.location}
                      </span>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 sm:mt-8 flex items-center justify-between gap-3 flex-wrap">
            <div
              className="flex items-center gap-1.5 sm:gap-2"
              role="tablist"
              aria-label="Testimonial slider pagination"
            >
              {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={safeCurrentIndex === idx}
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2 sm:h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    safeCurrentIndex === idx
                      ? "w-6 sm:w-8 bg-primary"
                      : "w-2 sm:w-2.5 bg-primary/20 hover:bg-primary/40"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <span className="text-[11px] sm:text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {String(safeCurrentIndex + 1).padStart(2, "0")} /{" "}
                {String(maxIndex + 1).padStart(2, "0")}
              </span>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous testimonial"
                  className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-primary bg-primary text-white shadow-xs transition-all duration-200 hover:bg-primary-hover active:scale-95 cursor-pointer"
                  style={{ backgroundColor: "#0F2A4A", color: "#FFFFFF" }}
                >
                  <IconChevronLeft className="h-4 w-4 text-white" aria-hidden="true" style={{ color: "#FFFFFF" }} />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next testimonial"
                  className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-primary bg-primary text-white shadow-xs transition-all duration-200 hover:bg-primary-hover active:scale-95 cursor-pointer"
                  style={{ backgroundColor: "#0F2A4A", color: "#FFFFFF" }}
                >
                  <IconChevronRight className="h-4 w-4 text-white" aria-hidden="true" style={{ color: "#FFFFFF" }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center sm:mt-14">
          <Link
            href="/#contact"
            className="btn-primary-navy inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-8 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover"
          >
            Share Your Experience or Connect with Us
            <IconArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
