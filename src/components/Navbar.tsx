"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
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

/* ─── Route icon map (SVG inline, keeps zero extra deps) ─── */
function NavIcon({ href }: { href: string }) {
  const map: Record<string, React.ReactNode> = {
    "/": (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
        <path d="M10.707 2.293a1 1 0 0 0-1.414 0l-7 7A1 1 0 0 0 3 11h1v6a1 1 0 0 0 1 1h4v-4h2v4h4a1 1 0 0 0 1-1v-6h1a1 1 0 0 0 .707-1.707l-7-7z" />
      </svg>
    ),
    "/properties": (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
        <path d="M4 4a2 2 0 0 0-2 2v1h16V6a2 2 0 0 0-2-2H4zm-2 5v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9H2z" />
      </svg>
    ),
    "/locations": (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
        <path
          fillRule="evenodd"
          d="M5.05 4.05a7 7 0 1 1 9.9 9.9L10 18.9l-4.95-4.95a7 7 0 0 1 0-9.9zM10 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"
          clipRule="evenodd"
        />
      </svg>
    ),
    "/compare": (
      <IconCompare className="h-4 w-4" />
    ),
    "/blog": (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
        <path
          fillRule="evenodd"
          d="M2 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5zm3 1h6v1H5V6zm0 3h6v1H5V9zm0 3h4v1H5v-1zm10-6h1a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-1V6z"
          clipRule="evenodd"
        />
      </svg>
    ),
    "/about": (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
        <path
          fillRule="evenodd"
          d="M10 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-7 9a7 7 0 1 1 14 0H3z"
          clipRule="evenodd"
        />
      </svg>
    ),
    "/contact": (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
        <path d="M2 3a1 1 0 0 1 1-1h2.153a1 1 0 0 1 .986.836l.74 4.435a1 1 0 0 1-.54 1.06l-1.548.773a11.037 11.037 0 0 0 6.105 6.105l.774-1.548a1 1 0 0 1 1.059-.54l4.435.74a1 1 0 0 1 .836.986V17a1 1 0 0 1-1 1h-2C7.82 18 2 12.18 2 5V3z" />
      </svg>
    ),
  };
  return <>{map[href] ?? null}</>;
}

const emptySubscribe = () => () => {};

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const pathname = usePathname();
  const { selectedSlugs } = useCompare();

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

           

            {/* Modern Animated Hamburger Toggle Button (Mobile & Tablet: lg:hidden) */}
            <button
              id="mobile-nav-toggle"
              type="button"
              onClick={toggleDrawer}
              aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={drawerOpen}
              aria-controls="mobile-navigation-drawer"
              className="relative inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-xl border-2 border-accent/75 bg-white/10 text-white backdrop-blur-md shadow-xs transition-all duration-250 hover:bg-white/20 hover:border-accent active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 cursor-pointer"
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

      {/* Mobile Hamburger Right-Side Drawer — Premium Dark Navy Design */}
      {drawerOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation Menu"
          className="fixed inset-0 z-60 flex justify-end lg:hidden"
        >
          {/* Blurred dark backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-fadeIn cursor-pointer"
            onClick={closeDrawer}
            aria-hidden="true"
          />

          {/* ── Drawer Panel ── */}
          <div
            className="relative z-10 flex h-full w-[82vw] sm:w-[52vw] max-w-[360px] min-w-[270px] flex-col overflow-y-auto animate-slideInRight shadow-2xl"
            style={{ background: "linear-gradient(160deg, #0F2A4A 0%, #0a1e35 60%, #071628 100%)" }}
          >

            {/* ── Drawer Header ── */}
            <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-white/10">
              {/* Logo */}
              <Link href="/" onClick={closeDrawer} aria-label="Aastha Realators Homes">
                <Image
                  src="/brand/logo-light.svg"
                  alt="Aastha Realators Homes"
                  width={150}
                  height={34}
                  className="h-7 w-auto object-contain"
                />
              </Link>

              {/* Close button */}
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white/80 hover:bg-accent hover:text-white hover:border-accent transition-all duration-200 cursor-pointer active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                <IconX className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* ── Gold Divider Tagline ── */}
            <div className="px-5 py-3 flex items-center gap-2">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-accent/70">
                Your Trusted Property Partner
              </span>
              <span className="h-px flex-1 bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
            </div>

            {/* ── Navigation Links ── */}
            <nav aria-label="Mobile Navigation" className="flex-1 px-4 pb-4">
              <ul className="flex flex-col gap-1.5">
                {navLinks.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/" && pathname.startsWith(item.href));

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeDrawer}
                        className={`group flex min-h-[48px] items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                          isActive
                            ? "bg-accent text-white shadow-lg shadow-accent/25"
                            : "bg-white/5 text-white/85 hover:bg-white/12 hover:text-white border border-white/8 hover:border-white/20"
                        }`}
                      >
                        {/* Icon + Label */}
                        <span className="flex items-center gap-3">
                          <span className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-200 ${
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-white/8 text-accent group-hover:bg-accent/20 group-hover:text-accent"
                          }`}>
                            <NavIcon href={item.href} />
                          </span>
                          <span>{item.label}</span>
                        </span>

                        {/* Right indicator */}
                        {item.isCompare && compareCount > 0 ? (
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isActive ? "bg-white/25 text-white" : "bg-accent text-white"
                          }`}>
                            {compareCount}
                          </span>
                        ) : isActive ? (
                          <span className="h-1.5 w-1.5 rounded-full bg-white ring-2 ring-white/30" aria-hidden="true" />
                        ) : (
                          <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5 text-white/25 group-hover:text-white/50 transition-colors">
                            <path fillRule="evenodd" d="M4.22 11.78a.75.75 0 0 1 0-1.06L8.44 6.5 4.22 2.28a.75.75 0 0 1 1.06-1.06l4.5 4.5a.75.75 0 0 1 0 1.06l-4.5 4.5a.75.75 0 0 1-1.06 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* ── CTA Section ── */}
            <div className="border-t border-white/10 bg-black/20 px-4 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] flex flex-col gap-3">

              {/* Trust badges row */}
              <div className="flex items-center justify-center gap-3 pb-1">
                <span className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-widest text-accent/80">
                  <svg viewBox="0 0 16 16" fill="currentColor" className="h-3 w-3 text-accent"><path fillRule="evenodd" d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm11.78-1.22a.75.75 0 0 0-1.06-1.06L7 9.44 5.28 7.72a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.06 0l4.25-4.25z" clipRule="evenodd" /></svg>
                  UP-RERA Certified
                </span>
                <span className="h-3 w-px bg-white/15" />
                <span className="text-[9px] font-semibold uppercase tracking-widest text-accent/80">Zero Brokerage</span>
              </div>

              {/* Call button */}
              <a
                href={BRAND_INFO.phoneHref}
                onClick={closeDrawer}
                className="flex min-h-[46px] items-center justify-center gap-2.5 rounded-xl bg-accent text-white px-4 py-2.5 text-sm font-bold shadow-lg shadow-accent/30 transition-all hover:brightness-110 active:scale-98"
              >
                <IconPhone className="h-4 w-4" aria-hidden="true" />
                <span>Call Us Now</span>
              </a>

              {/* WhatsApp button */}
              <a
                href={`https://wa.me/919891321123?text=${encodeURIComponent(
                  "Hello Aastha Realators Homes, I am interested in property guidance."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeDrawer}
                className="flex min-h-[46px] items-center justify-center gap-2.5 rounded-xl border border-[#25D366]/40 bg-[#25D366]/15 text-[#4ade80] px-4 py-2.5 text-sm font-bold transition-all hover:bg-[#25D366]/25 hover:border-[#25D366]/60 active:scale-98"
              >
                <IconWhatsApp className="h-5 w-5" aria-hidden="true" />
                <span>WhatsApp Advisory</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
