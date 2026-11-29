"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconArrowRight,
  IconCompare,
  IconPhone,
  IconWhatsApp,
  IconX,
} from "@/components/Icons";
import { BRAND_INFO } from "@/data/homepage";
import { useCompare } from "@/context/CompareContext";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const { selectedSlugs } = useCompare();

  useEffect(() => {
    setMounted(true);
  }, []);

  const compareCount = mounted ? selectedSlugs.length : 0;

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Properties", href: "/properties" },
    { label: "Locations", href: "/locations" },
    {
      label: "Compare",
      href: "/compare",
      isCompare: true,
    },
    { label: "Blog", href: "/blog" },
    { label: "About Us", href: "/about" },
    { label: "FAQs", href: "/#faq" },
    { label: "Contact Us", href: "/contact" },
  ];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [drawerOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  const toggleDrawer = () => {
    setDrawerOpen((prev) => !prev);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-250 ${
          scrolled
            ? "h-14 sm:h-16 md:h-auto bg-primary/95 backdrop-blur-md border-b border-white/10 shadow-md py-2 sm:py-2.5 text-white"
            : "h-14 sm:h-16 md:h-auto bg-primary backdrop-blur-md border-b border-white/10 py-2 sm:py-4 lg:py-5 text-white"
        }`}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label="Aastha Realators Homes Home"
            className="inline-flex items-center transition-all duration-200"
          >
            <Image
              src="/brand/logo-light.svg"
              alt="Aastha Realators Homes"
              width={190}
              height={42}
              className="h-7 w-auto object-contain sm:h-9"
              priority
            />
          </Link>

          {/* Desktop Navigation (Visible on lg: 1024px and up, completely untouched) */}
          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="nav-link-center relative py-1 text-sm font-medium tracking-wide transition-colors duration-200 whitespace-nowrap flex items-center gap-1.5 text-white/90 hover:text-accent"
              >
                {item.isCompare && (
                  <IconCompare className="h-4 w-4 text-accent" />
                )}
                <span>{item.label}</span>
                {item.isCompare && compareCount > 0 && (
                  <span className="ml-1 inline-flex items-center justify-center rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-white leading-none shadow-xs">
                    {compareCount}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/properties"
              className="group/navbtn btn-accent-gold btn-shine hidden sm:inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 whitespace-nowrap text-white shadow-xs active:scale-97"
            >
              Explore Properties
              <IconArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/navbtn:translate-x-1" aria-hidden="true" />
            </Link>

            {/* Mobile/Tablet Phone Action Icon */}
            <a
              href={BRAND_INFO.phoneHref}
              aria-label={`Call Aastha Realators at ${BRAND_INFO.phone}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20 hover:border-accent active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent lg:hidden"
            >
              <IconPhone className="h-4 w-4 text-accent" aria-hidden="true" />
            </a>

            {/* Modern Animated Hamburger Toggle Button (Mobile & Tablet: lg:hidden) */}
            <button
              id="mobile-nav-toggle"
              type="button"
              onClick={toggleDrawer}
              aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={drawerOpen}
              aria-controls="mobile-navigation-drawer"
              className="relative inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur-md shadow-xs transition-all duration-250 hover:bg-white/20 hover:border-accent/60 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 cursor-pointer"
            >
              <span className="sr-only">{drawerOpen ? "Close menu" : "Open menu"}</span>
              <div className="relative flex h-4 w-5 flex-col justify-between items-center" aria-hidden="true">
                {/* Line 1 */}
                <span
                  className={`h-0.5 w-5 rounded-full bg-white transition-all duration-300 ease-in-out origin-center ${
                    drawerOpen ? "translate-y-[7px] rotate-45 bg-accent" : ""
                  }`}
                />
                {/* Line 2 */}
                <span
                  className={`h-0.5 w-5 rounded-full bg-white transition-all duration-200 ease-in-out ${
                    drawerOpen ? "opacity-0 scale-x-0" : "opacity-100 scale-x-100"
                  }`}
                />
                {/* Line 3 */}
                <span
                  className={`h-0.5 w-5 rounded-full bg-white transition-all duration-300 ease-in-out origin-center ${
                    drawerOpen ? "-translate-y-[7px] -rotate-45 bg-accent" : ""
                  }`}
                />
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Hamburger Right-Side Drawer */}
      {drawerOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation Menu"
          className="fixed inset-0 z-60 flex justify-end lg:hidden"
        >
          {/* Subtle Dark Backdrop */}
          <div
            className="fixed inset-0 bg-primary/75 backdrop-blur-xs transition-opacity animate-fadeIn cursor-pointer"
            onClick={closeDrawer}
            aria-hidden="true"
          />

          {/* Right Side Drawer Panel (Half Screen Width on mobile/tablet) */}
          <div className="relative z-10 flex h-full w-[78vw] sm:w-[50vw] max-w-[340px] min-w-[260px] flex-col justify-between overflow-y-auto border-l border-border bg-surface p-4 sm:p-5 shadow-2xl animate-slideInRight pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
            <div>
              {/* Header inside drawer */}
              <div className="flex items-center justify-between border-b border-border pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse" aria-hidden="true" />
                  <span className="text-xs font-extrabold uppercase tracking-widest text-primary">
                    Navigation Menu
                  </span>
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:text-primary hover:bg-slate-200 hover:border-accent border border-border/80 transition-all cursor-pointer active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <IconX className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Navigation Links in clean vertical stack */}
              <nav aria-label="Mobile Navigation" className="mt-3.5">
                <ul className="flex flex-col space-y-1.5">
                  {navLinks.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      (item.href !== "/" && item.href !== "/#faq" && pathname.startsWith(item.href));

                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={closeDrawer}
                          className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-all active:scale-98 ${
                            isActive
                              ? "bg-primary text-white border border-primary shadow-xs font-bold"
                              : "border border-border/70 bg-bg text-slate-800 font-semibold hover:border-accent hover:text-primary hover:bg-slate-100"
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            {item.isCompare && (
                              <IconCompare className={`h-4 w-4 ${isActive ? "text-accent" : "text-accent"}`} />
                            )}
                            <span>{item.label}</span>
                          </span>

                          {item.isCompare && compareCount > 0 ? (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold shadow-xs ${
                                isActive ? "bg-accent text-white" : "bg-primary text-white"
                              }`}
                            >
                              {compareCount}
                            </span>
                          ) : isActive ? (
                            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            {/* Quick Actions at bottom of drawer */}
            <div className="mt-5 pt-3.5 border-t border-border flex flex-col gap-2.5">
              {/* Primary Action Button */}
              <Link
                href="/properties"
                onClick={closeDrawer}
                className="group btn-accent-gold btn-shine flex min-h-[42px] items-center justify-center gap-2 rounded-xl text-xs font-bold text-white shadow-xs transition-all active:scale-98"
              >
                <span>Explore Properties</span>
                <IconArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </Link>

              {/* Call & WhatsApp Action Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={BRAND_INFO.phoneHref}
                  onClick={closeDrawer}
                  className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-primary text-white px-2.5 py-2 text-xs font-bold shadow-xs transition-all hover:bg-primary-hover active:scale-98"
                >
                  <IconPhone className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Call</span>
                </a>

                <a
                  href={`https://wa.me/919891321123?text=${encodeURIComponent(
                    "Hello Aastha Realators Homes, I am interested in property guidance."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeDrawer}
                  className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#25D366] text-white px-2.5 py-2 text-xs font-bold shadow-xs transition-all hover:bg-[#20ba59] active:scale-98"
                >
                  <IconWhatsApp className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </div>

              <p className="text-[10px] text-center text-muted font-medium pt-0.5">
                UP-RERA Certified • Zero Brokerage
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
