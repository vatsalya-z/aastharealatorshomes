"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  IconArrowRight,
  IconBuilding,
  IconCheckCircle,
  IconStar,
} from "@/components/Icons";

const HERO_TRUST_CARDS = [
  {
    icon: IconCheckCircle,
    title: "Zero Brokerage",
    subtitle: "Direct developer pricing",
  },
  {
    icon: IconBuilding,
    title: "54+ Verified Projects",
    subtitle: "Noida, Gr. Noida & Yamuna Exp.",
  },
  {
    icon: IconStar,
    title: "10,000+ Families Guided",
    subtitle: "4.8★ rated NCR advisory",
  },
];

// ============================================================================
// HERO IMAGES (right side)
// Each slide = 1 big background image (main) + 1 smaller overlapping image
// (secondary). Both change together every SLIDE_INTERVAL_MS.
//
// >>> Put your image paths in `src` (example: "/images/hero-1.jpg").
// >>> Add or remove slides freely. Leave src as "" to show a placeholder.
// ============================================================================
const SLIDE_INTERVAL_MS = 5000; // keep in sync with `heroDotFill 5s` in the CSS

interface HeroImage {
  src: string;
  alt: string;
}

const HERO_SLIDES: { main: HeroImage; secondary: HeroImage }[] = [
  {
    main: { src: "/images/home-page-hero-3.png", alt: "Verified luxury residential towers across Delhi NCR" },
    secondary: { src: "", alt: "Modern apartment interior in Noida" },
  },
  {
    main: { src: "/images/home-page-hero-4.png", alt: "Premium housing project in Greater Noida West" },
    secondary: { src: "", alt: "Clubhouse and amenities of an NCR project" },
  },
  {
    main: { src: "/images/home-page-hero-5.png", alt: "Upcoming launch on Yamuna Expressway" },
    secondary: { src: "", alt: "Family home with garden view" },
  },
];

// Rotating headline phrases (typewriter effect)
const ROTATING_PHRASES = [
  "Compare Noida · Greater Noida · Yamuna Expressway · Ghaziabad",
  "UP-RERA Registered Developments · Zero Brokerage Advisory",
  "Evaluate Side-by-Side Carpet Area, Price & Metro Distance",
  "Top NCR Builders · Godrej, Gaurs, Sobha, ATS & L&T",
];

// Subtext (revealed word by word)
const HERO_SUBTEXT =
  "Discover, explore and compare verified residential properties across Delhi NCR. Evaluate locations, pricing, configurations and amenities with trusted RERA-certified advisory.";

// Heading words for staggered word-by-word reveal
const TITLE_PREFIX_WORDS = ["Find", "Your"];
const TITLE_HIGHLIGHT_WORDS = ["Perfect", "Home"];

// Shows the real image, or a placeholder while the path is still empty
function HeroPhoto({
  src,
  alt,
  priority = false,
  sizes,
  label,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  sizes: string;
  label: string;
}) {
  if (!src) {
    return (
      <div className="hero-photo-placeholder" role="img" aria-label={alt}>
        <span>{label}</span>
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      className="object-fit "
    />
  );
}

export function HeroSection() {
  const [isRevealed, setIsRevealed] = useState(false);
  const [typedText, setTypedText] = useState(ROTATING_PHRASES[0]);
  const [parallaxOffset, setParallaxOffset] = useState(0);

  // Image slider state
  const [slide, setSlide] = useState(0);
  const [tabHidden, setTabHidden] = useState(false);

  // Trigger reveal on mount
  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsRevealed(true);
    }, 40);
    return () => clearTimeout(timeout);
  }, []);

  // Typewriter effect: types a phrase, holds, erases, then moves to the next one
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let phraseIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let timeout: ReturnType<typeof setTimeout>;

    const tick = () => {
      // Pause while the tab is hidden
      if (document.visibilityState === "hidden") {
        timeout = setTimeout(tick, 500);
        return;
      }

      const phrase = ROTATING_PHRASES[phraseIdx];

      if (!deleting) {
        charIdx++;
        setTypedText(phrase.slice(0, charIdx));
        if (charIdx === phrase.length) {
          deleting = true;
          timeout = setTimeout(tick, 1800); // hold full text
          return;
        }
        timeout = setTimeout(tick, 45); // typing speed
      } else {
        charIdx--;
        setTypedText(phrase.slice(0, charIdx));
        if (charIdx === 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % ROTATING_PHRASES.length;
          timeout = setTimeout(tick, 350);
          return;
        }
        timeout = setTimeout(tick, 22); // erasing speed
      }
    };

    timeout = setTimeout(tick, 1100); // start after heading reveal
    return () => clearTimeout(timeout);
  }, []);

  // Track tab visibility so the image slider pauses when the tab is hidden
  useEffect(() => {
    const onVis = () => setTabHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Change BOTH images every 5 seconds.
  // Depends on `slide`, so clicking a dot restarts the 5s timer automatically.
  useEffect(() => {
    if (tabHidden) return;
    if (HERO_SLIDES.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = setTimeout(() => {
      setSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_INTERVAL_MS);

    return () => clearTimeout(id);
  }, [slide, tabHidden]);

  // Desktop-only parallax effect (up to 20px on scroll)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.innerWidth < 1024) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId: number;
    const handleScroll = () => {
      rafId = requestAnimationFrame(() => {
        const scrolled = window.scrollY;
        // Cap parallax displacement at 20px
        const offset = Math.min(scrolled * 0.08, 20);
        setParallaxOffset(offset);
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="hero"
      aria-label="Aastha Realators Homes Overview"
      className="hero"
    >
      {/* 1. BACKGROUND (colored, layered with glows, CSS dot pattern & drifting circles) */}
      <div className="hero-bg" aria-hidden="true" />

      {/* Blurred decorative circles that drift slowly */}
      <div
        className="hero-circle-1"
        style={{
          transform: `translate3d(0, ${-parallaxOffset * 0.6}px, 0)`,
        }}
        aria-hidden="true"
      />
      <div
        className="hero-circle-2"
        style={{
          transform: `translate3d(0, ${parallaxOffset * 0.5}px, 0)`,
        }}
        aria-hidden="true"
      />
      <div
        className="hero-circle-3"
        style={{
          transform: `translate3d(0, ${-parallaxOffset * 0.4}px, 0)`,
        }}
        aria-hidden="true"
      />

      {/* Main Container */}
      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20 lg:pb-24">
        {/* 3. LAYOUT: Desktop 2-column grid 1fr / 1.1fr; Tablet/mobile single-column */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] xl:grid-cols-[0.92fr_1.18fr] gap-10 lg:gap-14 items-center">
            {/* Left Column: Text Content and Animations */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left max-w-xl mx-auto lg:max-w-none">
            {/* 4. Small Eyebrow Pill (text slides in from the left) */}
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-2 text-[12px] font-semibold text-accent uppercase tracking-[1.5px] shadow-xs mb-5 sm:mb-6">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
              </span>
              <span
                className={`hero-eyebrow-text ${
                  isRevealed ? "is-revealed" : ""
                }`}
              >
                Trusted NCR Property Comparison
              </span>
            </div>

            {/* 4. Main Heading (h1) with word-by-word reveal, gold shimmer & animated underline */}
            <h1 className="hero-title">
              {/* Prefix Words ("Find", "Your") */}
              {TITLE_PREFIX_WORDS.map((word, i) => (
                <span
                  key={word}
                  className="inline-block overflow-hidden align-top mr-[0.25em]"
                >
                  <span
                    className={`hero-word ${isRevealed ? "is-revealed" : ""}`}
                    style={{ transitionDelay: `${i * 80}ms` }}
                  >
                    {word}
                  </span>
                </span>
              ))}

              {/* Highlight phrase ("Perfect Home") with shimmer + animated gold underline */}
              <span
                className={`gold-draw-underline hero-shimmer ${
                  isRevealed ? "is-revealed" : ""
                }`}
              >
                {TITLE_HIGHLIGHT_WORDS.map((word, i) => (
                  <span
                    key={word}
                    className={`inline-block overflow-hidden align-top ${
                      i < TITLE_HIGHLIGHT_WORDS.length - 1 ? "mr-[0.25em]" : ""
                    }`}
                  >
                    <span
                      className={`hero-word ${
                        isRevealed ? "is-revealed" : ""
                      }`}
                      style={{
                        transitionDelay: `${(TITLE_PREFIX_WORDS.length + i) * 80}ms`,
                      }}
                    >
                      {word}
                    </span>
                  </span>
                ))}
              </span>
            </h1>

            {/* Typewriter line under heading */}
            <div className="mt-3 sm:mt-4 hero-rotator text-xs sm:text-sm font-semibold text-accent/90 tracking-wide min-h-[2.8em] sm:min-h-[1.75em]">
              <span className="hero-typed">{typedText}</span>
              <span className="hero-cursor" aria-hidden="true" />
            </div>

            {/* Subtext Paragraph (appears word by word, starts at 500ms) */}
            <p className="mt-5 sm:mt-6 max-w-[560px] text-base sm:text-lg text-white/80 leading-relaxed font-normal">
              {HERO_SUBTEXT.split(" ").map((word, i) => (
                <span
                  key={i}
                  className={`hero-sub-word ${isRevealed ? "is-revealed" : ""}`}
                  style={{ transitionDelay: `${500 + i * 35}ms` }}
                >
                  {word}
                </span>
              ))}
            </p>

            {/* CTA Row (delay 700ms) */}
            <div
              className={`hero-fade-item mt-7 sm:mt-9 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto transition-all duration-700 ease-out ${
                isRevealed
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
              style={{ transitionDelay: "700ms" }}
            >
              <Link
                href="/compare"
                className="group btn-accent-gold btn-shine relative inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold text-white shadow-lg transition-all active:scale-95 focus-visible:outline focus-visible:outline-3 focus-visible:outline-accent"
              >
                <span>Compare properties</span>
                <IconArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/properties"
                className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/40 hover:border-white bg-white/5 hover:bg-white/10 px-8 py-3.5 text-sm font-semibold text-white shadow-xs transition-all active:scale-95 focus-visible:outline focus-visible:outline-3 focus-visible:outline-accent"
              >
                <span>Explore projects</span>
              </Link>
            </div>
          </div>

          {/* Right Column: large expanded hero image card */}
          <div className="w-full max-w-2xl sm:max-w-[620px] lg:max-w-[660px] xl:max-w-[720px] 2xl:max-w-[760px] mx-auto relative mt-4 lg:mt-0">
            <div
              className={`hero-media-wrapper ${
                isRevealed ? "is-revealed" : ""
              }`}
              style={{
                transform: isRevealed
                  ? `translate3d(0, ${-parallaxOffset}px, 0)`
                  : undefined,
              }}
            >
              {/* Gold offset outline shape behind image */}
              <div className="hero-offset-outline" aria-hidden="true" />

              {/* IMAGE 1: big background image (changes every 5s) */}
              <div
                className="hero-media relative z-10"
                role="region"
                aria-roledescription="carousel"
                aria-label="Featured property images"
              >
                {HERO_SLIDES.map((s, i) => (
                  <div
                    key={`main-${i}`}
                    className={`hero-slide ${i === slide ? "is-active" : ""}`}
                    aria-hidden={i !== slide}
                  >
                    <HeroPhoto
                      src={s.main.src}
                      alt={s.main.alt}
                      priority={i === 0}
                      sizes="(max-width: 680px) 120vw, (max-width: 1024px) 500px, 560px"
                      label={`Image 1 · slide ${i + 1} (add path)`}
                    />
                  </div>
                ))}

                {/* Subtle gradient vignette on image */}
                <div
                  className="absolute inset-0 z-[2] bg-gradient-to-t from-primary/40 via-transparent to-transparent pointer-events-none"
                  aria-hidden="true"
                />

                {/* Dots with 5s progress fill */}
                <div className="hero-dots" role="tablist" aria-label="Choose slide">
                  {HERO_SLIDES.map((_, i) => (
                    <button
                      key={`dot-${i}`}
                      type="button"
                      role="tab"
                      aria-selected={i === slide}
                      aria-label={`Show slide ${i + 1}`}
                      onClick={() => setSlide(i)}
                      className={`hero-dot ${i === slide ? "is-active" : ""}`}
                    >
                      {i === slide && (
                        <span key={`fill-${slide}`} className="hero-dot-fill" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* IMAGE 2: smaller overlapping image (changes together with image 1) */}
              

              {/* Floating Glass Card 1 (Top-Right): Rating */}
              <div
                className="hero-float-card hero-float-card-1 -top-3 -right-3 sm:-top-5 sm:-right-5 px-3.5 py-2.5 sm:px-4 sm:py-3 hidden sm:flex items-center gap-3"
                aria-label="Rating Card"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/20 border border-accent/40 text-accent">
                  <IconStar className="h-4 w-4 fill-accent text-accent" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-white leading-tight">
                    4.8 Rating
                  </p>
                  <p className="text-[11px] text-white/75 mt-0.5">
                    Trusted by 10k+ buyers
                  </p>
                </div>
              </div>

              {/* Floating Glass Card 2 (Bottom-Left): New Launch
                  (hidden on phones so it doesn't overlap image 2) */}
              <div
                className="hero-float-card hero-float-card-2 -bottom-5 -left-5 px-4 py-3 hidden sm:flex items-center gap-3"
                aria-label="New Launch Highlight"
              >
                <div className="text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-on-accent">
                      NEW
                    </span>
                    <p className="text-sm font-bold text-white">
                      New launch from ₹45 L
                    </p>
                  </div>
                  <p className="text-[11px] text-white/75 mt-0.5">
                    Noida · Gr. Noida · Yamuna Exp.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Trust Factor Cards */}
        <div
          className={`mt-10 lg:mt-12 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 transition-all duration-700 ease-out ${
            isRevealed
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-4"
          }`}
          style={{ transitionDelay: "800ms" }}
          aria-label="Key trust factors"
        >
          {HERO_TRUST_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-3.5 py-3 sm:px-4 sm:py-3.5 backdrop-blur-md transition-all duration-200 hover:border-accent/50 hover:bg-white/15"
              >
                <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg bg-accent/20 border border-accent/35 text-accent">
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 text-left">
                  <p className="text-xs sm:text-sm font-bold text-white leading-tight truncate">
                    {card.title}
                  </p>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-white/75 truncate">
                    {card.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. CURVED BOTTOM EDGE (Inline SVG wave with gold accent wave layer behind it) */}
      <svg
        className="hero-curve"
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Secondary thinner gold accent wave layer behind it in var(--accent) at 35% opacity, offset slightly */}
        <path
          d="M0,-3 C360,117 1080,117 1440,-3 L1440,140 L0,140 Z"
          fill="var(--accent)"
          fillOpacity="0.35"
        />
        <path
          d="M0,-1 C360,119 1080,119 1440,-1"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeOpacity="0.4"
          fill="none"
        />
        {/* Main curve matching next section background (var(--bg)) */}
        <path
          d="M0,0 C360,120 1080,120 1440,0 L1440,140 L0,140 Z"
          fill="var(--bg)"
        />
      </svg>
    </section>
  );
}