"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { TextType } from "@/components/animations/TextType";
import { IconArrowRight } from "@/components/Icons";

export interface PageHeroProps {
  id?: string;
  breadcrumbs?: { name: string; url: string }[];
  eyebrow?: string;
  titlePrefix: string;
  titleHighlight: string;
  animatedWords: string[];
  description: string;
  primaryCta?: {
    label: string;
    href?: string;
    onClick?: () => void;
    external?: boolean;
    icon?: React.ReactNode;
  };
  secondaryCta?: {
    label: string;
    href?: string;
    onClick?: () => void;
    external?: boolean;
    icon?: React.ReactNode;
  };
  supportingLine?: string;
  imageSrc: string;
  imageAlt: string;
  imagePriority?: boolean;
  /** Optional glass card floating on the bottom-left of the image */
  floatCard?: { title: string; subtitle?: string };
  children?: React.ReactNode;
  className?: string;
  compact?: boolean;
  imageOnMobile?: boolean;
  variant?: "dark" | "white";
}

const PRIMARY_CTA_CLASS =
  "group btn-accent-gold btn-shine relative inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white shadow-lg transition-all active:scale-95 focus-visible:outline focus-visible:outline-3 focus-visible:outline-accent";

const SECONDARY_CTA_CLASS =
  "group inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/40 hover:border-white bg-white/5 hover:bg-white/10 px-7 py-3 text-sm font-semibold text-white shadow-xs transition-all active:scale-95 focus-visible:outline focus-visible:outline-3 focus-visible:outline-accent";

export function PageHero({
  id = "page-hero",
  breadcrumbs,
  eyebrow = "SMART PROPERTY DISCOVERY",
  titlePrefix,
  titleHighlight,
  animatedWords,
  description,
  primaryCta,
  secondaryCta,
  supportingLine,
  imageSrc,
  imageAlt,
  imagePriority = true,
  floatCard,
  children,
  className = "",
  compact = false,
  imageOnMobile = false,
  variant = "dark",
}: PageHeroProps) {
  const [isRevealed, setIsRevealed] = useState(false);
  const isWhite = variant === "white";

  const secondaryCtaClass = isWhite
    ? "group inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-primary/30 hover:border-primary bg-slate-50 hover:bg-slate-100 px-7 py-3 text-sm font-semibold text-primary shadow-xs transition-all active:scale-95 focus-visible:outline focus-visible:outline-3 focus-visible:outline-accent"
    : SECONDARY_CTA_CLASS;

  useEffect(() => {
    const t = setTimeout(() => setIsRevealed(true), 40);
    return () => clearTimeout(t);
  }, []);

  const arrow = (
    <IconArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
  );

  return (
    <section
      id={id}
      aria-label={`${titlePrefix} ${titleHighlight}`}
      className={
        isWhite
          ? `relative bg-white text-slate-900 border-b border-slate-200 pt-[76px] sm:pt-[88px] lg:pt-[96px] ${className}`
          : `hero hero-page ${className}`
      }
    >
      {/* Colored layered background + drifting circles (dark variant only) */}
      {!isWhite && (
        <>
          <div className="hero-bg" aria-hidden="true" />
          <div className="hero-circle-1" aria-hidden="true" />
          <div className="hero-circle-2" aria-hidden="true" />
          <div className="hero-circle-3" aria-hidden="true" />
        </>
      )}

      <div
        className={`relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${
          compact ? "pb-8 sm:pb-12 lg:pb-16" : "pb-12 sm:pb-16 lg:pb-20"
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* Left Column: Content, Typography, and Actions */}
          <div className="lg:col-span-6 space-y-4 sm:space-y-6 text-center lg:text-left mx-auto lg:mx-0 max-w-xl lg:max-w-none">
            {/* Optional Breadcrumbs */}
            {breadcrumbs && breadcrumbs.length > 0 && (
              <div
                className={`flex justify-center lg:justify-start hero-load-1 ${
                  !isWhite ? "hero-breadcrumbs" : ""
                }`}
              >
                <Breadcrumbs items={breadcrumbs} />
              </div>
            )}

            {/* Eyebrow pill with pulsing gold dot */}
            {eyebrow && (
              <div className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3.5 py-1.5 text-xs font-semibold text-accent uppercase tracking-[1.5px] shadow-xs hero-load-1">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
                </span>
                <span>{eyebrow}</span>
              </div>
            )}

            {/* Heading: text-slate-900 for white, text-white for dark */}
            <h1
              className={`text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.15] hero-load-2 ${
                isWhite ? "text-slate-900" : "text-white"
              }`}
            >
              {titlePrefix}{" "}
              <span className="hero-shimmer-text">{titleHighlight}</span>
              {animatedWords && animatedWords.length > 0 && (
                <span className="block mt-1 sm:mt-2 text-xl sm:text-3xl lg:text-4xl font-bold text-accent min-h-[1.3em]">
                  <TextType
                    words={animatedWords}
                    typingSpeed={65}
                    deletingSpeed={35}
                    pauseDuration={1800}
                    typeEffect="fade"
                    deleteMode="backspace"
                    cursorStyle="bar"
                    cursorGlide={true}
                    showCursor={true}
                    loop={true}
                    startOnVisible={true}
                    textColors={["var(--accent)", "#F4D77A"]}
                    className="text-accent"
                  />
                </span>
              )}
            </h1>

            {/* Page Description */}
            <p
              className={`max-w-xl mx-auto lg:mx-0 text-sm sm:text-base leading-relaxed font-normal hero-load-3 ${
                isWhite ? "text-slate-600" : "text-white/80"
              }`}
            >
              {description}
            </p>

            {/* Custom Children (e.g. search bar, filters, status pills) */}
            {children}

            {/* CTA Buttons */}
            {(primaryCta || secondaryCta) && (
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1 w-full hero-load-4">
                {primaryCta &&
                  (primaryCta.onClick ? (
                    <button
                      type="button"
                      onClick={primaryCta.onClick}
                      className={PRIMARY_CTA_CLASS}
                    >
                      <span>{primaryCta.label}</span>
                      {primaryCta.icon ?? arrow}
                    </button>
                  ) : primaryCta.href?.startsWith("#") ? (
                    <a href={primaryCta.href} className={PRIMARY_CTA_CLASS}>
                      <span>{primaryCta.label}</span>
                      {primaryCta.icon ?? arrow}
                    </a>
                  ) : (
                    <Link href={primaryCta.href || "#"} className={PRIMARY_CTA_CLASS}>
                      <span>{primaryCta.label}</span>
                      {primaryCta.icon ?? arrow}
                    </Link>
                  ))}

                {secondaryCta &&
                  (secondaryCta.onClick ? (
                    <button
                      type="button"
                      onClick={secondaryCta.onClick}
                      className={secondaryCtaClass}
                    >
                      {secondaryCta.icon}
                      <span>{secondaryCta.label}</span>
                      {!secondaryCta.icon && arrow}
                    </button>
                  ) : secondaryCta.href?.startsWith("#") ||
                    secondaryCta.href?.startsWith("tel:") ||
                    secondaryCta.href?.startsWith("mailto:") ? (
                    <a href={secondaryCta.href} className={secondaryCtaClass}>
                      {secondaryCta.icon}
                      <span>{secondaryCta.label}</span>
                      {!secondaryCta.icon && arrow}
                    </a>
                  ) : (
                    <Link href={secondaryCta.href || "#"} className={secondaryCtaClass}>
                      {secondaryCta.icon}
                      <span>{secondaryCta.label}</span>
                      {!secondaryCta.icon && arrow}
                    </Link>
                  ))}
              </div>
            )}

            {/* Compact Supporting Trust Line */}
            {supportingLine && (
              <p className="text-xs font-medium text-white/70 tracking-wide pt-1 hero-load-4">
                {supportingLine}
              </p>
            )}
          </div>

          {/* Right Column: framed image (matching home hero large expanded dimensions) */}
          <div
            className={`${
              imageOnMobile ? "block" : "hidden"
            } lg:block lg:col-span-6 w-full hero-load-2 ${
              imageOnMobile ? "mt-6 lg:mt-0" : ""
            }`}
          >
            <div className="w-full max-w-2xl sm:max-w-[620px] lg:max-w-[660px] xl:max-w-[720px] 2xl:max-w-[760px] mx-auto relative">
              <div
                className={`hero-media-wrapper ${
                  isRevealed ? "is-revealed" : ""
                }`}
              >
              {/* Gold offset outline behind the image */}
              <div className="hero-offset-outline" aria-hidden="true" />

              <div className="group hero-media relative z-10">
                <Image
                  src={imageSrc}
                  alt={imageAlt}
                  fill
                  priority={imagePriority}
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover object-center hero-img-settle hero-parallax group-hover:scale-103"
                />
                {/* Soft navy vignette (dark variant only) */}
                {!isWhite && (
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-primary/40 via-transparent to-transparent pointer-events-none"
                    aria-hidden="true"
                  />
                )}
              </div>

              {/* Optional floating glass card */}
              {floatCard && (
                <div
                  className={`hero-float-card hero-float-card-2 -bottom-5 -left-5 px-4 py-3 flex items-center gap-3 ${
                    isWhite ? "bg-white/95 border border-slate-200 shadow-xl" : ""
                  }`}
                >
                  <div className="text-left">
                    <p
                      className={`text-sm font-bold ${
                        isWhite ? "text-slate-900" : "text-white"
                      }`}
                    >
                      {floatCard.title}
                    </p>
                    {floatCard.subtitle && (
                      <p
                        className={`text-[11px] mt-0.5 ${
                          isWhite ? "text-slate-500" : "text-white/75"
                        }`}
                      >
                        {floatCard.subtitle}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        </div>
      </div>

      {/* Curved bottom edge (dark variant only) */}
      {!isWhite && (
        <svg
          className="hero-curve"
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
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
          <path
            d="M0,0 C360,120 1080,120 1440,0 L1440,140 L0,140 Z"
            fill="var(--bg)"
          />
        </svg>
      )}
    </section>
  );
}