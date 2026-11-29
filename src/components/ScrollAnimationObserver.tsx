"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function ScrollAnimationObserver() {
  const pathname = usePathname();
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    // Ensure .js class is added to documentElement
    if (!document.documentElement.classList.contains("js")) {
      document.documentElement.classList.add("js");
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Selector covering all animation and reveal targets
    const selector = [
      ".reveal",
      ".reveal-up",
      ".reveal-left",
      ".reveal-right",
      ".reveal-zoom",
      ".reveal-fade",
      ".reveal-image",
      ".card-grid-reveal > .card",
      ".compare-row-reveal",
      ".gold-accent-line",
      "[data-counter]",
      ".ca-reveal",
      ".reveal-on-scroll",
    ].join(", ");

    const elements = document.querySelectorAll<HTMLElement>(selector);

    if (prefersReducedMotion) {
      elements.forEach((el) => {
        el.classList.add("is-visible", "is-revealed");
        if (el.dataset.counter) {
          el.textContent = el.dataset.counter;
        }
      });
      return;
    }

    // Number Counter Animation Helper (1.5s, ease-out)
    const animateCounter = (el: HTMLElement) => {
      const rawTarget = el.dataset.counter;
      if (!rawTarget) return;
      const targetVal = parseFloat(rawTarget.replace(/[^0-9.]/g, ""));
      if (isNaN(targetVal)) return;

      const prefix = el.dataset.prefix || "";
      const suffix = el.dataset.suffix || "";
      const duration = 1500;
      const startTime = performance.now();

      const updateCount = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // ease-out cubic
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentVal = Math.round(targetVal * easeOut);

        el.textContent = `${prefix}${currentVal}${suffix}`;

        if (progress < 1) {
          requestAnimationFrame(updateCount);
        } else {
          el.textContent = `${prefix}${targetVal}${suffix}`;
        }
      };

      requestAnimationFrame(updateCount);
    };

    // IntersectionObserver with threshold 0.15 and rootMargin "0px 0px -60px 0px"
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;

            // Apply custom data-delay if present
            if (target.dataset.delay) {
              target.style.transitionDelay = `${target.dataset.delay}ms`;
            }

            // Mark as visible
            target.classList.add("is-visible", "is-revealed");

            // If it has counter, count up
            if (target.dataset.counter) {
              animateCounter(target);
            }

            // Stop observing once animated
            observer.unobserve(target);

            // Remove will-change after transition ends to free GPU memory
            target.addEventListener(
              "transitionend",
              () => {
                target.style.willChange = "auto";
              },
              { once: true }
            );
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -60px 0px",
      }
    );

    elements.forEach((el) => {
      // Check if already in viewport on initial load
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        if (el.dataset.delay) {
          el.style.transitionDelay = `${el.dataset.delay}ms`;
        }
        el.classList.add("is-visible", "is-revealed");
        if (el.dataset.counter) {
          animateCounter(el);
        }
        el.addEventListener(
          "transitionend",
          () => {
            el.style.willChange = "auto";
          },
          { once: true }
        );
      } else {
        observer.observe(el);
      }
    });

    // Parallax on hero and feature image (desktop only, translateY max 40px)
    let rafId: number | null = null;
    const isDesktop = window.innerWidth >= 768;
    const parallaxElements = isDesktop
      ? document.querySelectorAll<HTMLElement>(".parallax-bg, .hero-parallax")
      : [];

    const handleScroll = () => {
      if (rafId) return;

      rafId = window.requestAnimationFrame(() => {
        // Update scroll progress bar
        const scrollTotal =
          document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollTotal > 0 ? (window.scrollY / scrollTotal) * 100 : 0;
        setScrollProgress(progress);

        // Sticky header compact shadow after 80px scroll
        const header = document.querySelector("header");
        if (header) {
          if (window.scrollY > 80) {
            header.classList.add("header-scrolled-compact");
          } else {
            header.classList.remove("header-scrolled-compact");
          }
        }

        // Parallax calculations (max 40px)
        if (parallaxElements.length > 0 && !prefersReducedMotion) {
          parallaxElements.forEach((el) => {
            const parent = el.parentElement;
            if (!parent) return;
            const rect = parent.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
              const rawOffset = (rect.top - window.innerHeight / 2) * 0.08;
              const clampedOffset = Math.max(-40, Math.min(40, rawOffset));
              el.style.transform = `translate3d(0, ${clampedOffset.toFixed(1)}px, 0)`;
            }
          });
        }

        rafId = null;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [pathname]);

  return (
    <div
      id="scroll-progress-bar"
      style={{ width: `${scrollProgress}%` }}
      aria-hidden="true"
    />
  );
}
