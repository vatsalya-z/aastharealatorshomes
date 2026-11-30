import Image from "next/image";
import Link from "next/link";
import {
  IconClock,
  IconGlobe,
  IconMail,
  IconMapPin,
  IconPhone,
  IconShieldCheck,
} from "@/components/Icons";
import { BRAND_INFO, POPULAR_LOCATIONS } from "@/data/homepage";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "All Properties", href: "/properties" },
  { label: "Compare Properties", href: "/compare" },
  { label: "NCR Locations", href: "/locations" },
  { label: "Real Estate Blog", href: "/blog" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-border bg-primary text-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 md:gap-10">
          {/* Brand Column (About Us) */}
          <div className="reveal-up space-y-4 flex flex-col items-center text-center md:items-start md:text-left" data-delay="0">
            <div className="inline-flex rounded-xl bg-white/95 px-3 py-1.5 shadow-sm">
              <Image
                src="/brand/logo-dark.svg"
                alt="Aastha Realators Homes"
                width={180}
                height={40}
                loading="lazy"
                className="h-8 w-auto object-contain"
              />
            </div>

            <p className="text-sm leading-relaxed text-white/80 max-w-md mx-auto md:max-w-none md:mx-0">
              {BRAND_INFO.footerDescription}
            </p>

            <div className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs">
              <IconShieldCheck
                className="h-4 w-4 shrink-0 text-accent footer-icon-lift"
                aria-hidden="true"
              />
              <div className="text-left">
                <span className="block text-[10px] uppercase tracking-wider text-white/60">
                  RERA Reg. No
                </span>
                <span className="font-semibold text-white">
                  {BRAND_INFO.reraNumber}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="reveal-up" data-delay="120">
            <h3 className="text-sm font-bold tracking-wider text-white uppercase">
              Quick Links
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm md:flex md:flex-col md:space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/80 transition-colors hover:text-accent link-underline-grow"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Locations */}
          <div className="reveal-up" data-delay="240">
            <h3 className="text-sm font-bold tracking-wider text-white uppercase">
              Popular Locations
            </h3>
            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm md:flex md:flex-col md:space-y-2.5">
              {POPULAR_LOCATIONS.map((loc) => (
                <li key={loc.id}>
                  <Link
                    href={`/locations/${loc.id}`}
                    className="flex items-center justify-between text-white/80 transition-colors hover:text-accent "
                  >
                    <span>{loc.name} </span>
                    
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="reveal-up" data-delay="360">
            <h3 className="text-sm font-bold tracking-wider text-white uppercase">
              Get in Touch
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={BRAND_INFO.phoneHref}
                  className="flex items-center gap-2.5 text-white/90 transition-colors hover:text-accent active:scale-95 min-h-[44px]"
                >
                  <IconPhone className="h-4 w-4 shrink-0 text-accent footer-icon-lift" aria-hidden="true" />
                  <span>{BRAND_INFO.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={BRAND_INFO.emailHref}
                  className="flex items-center gap-2.5 text-white/90 transition-colors hover:text-accent active:scale-95 min-h-[44px]"
                >
                  <IconMail className="h-4 w-4 shrink-0 text-accent footer-icon-lift" aria-hidden="true" />
                  <span>{BRAND_INFO.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={BRAND_INFO.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-white/90 transition-colors hover:text-accent active:scale-95 min-h-[44px]"
                >
                  <IconGlobe className="h-4 w-4 shrink-0 text-accent footer-icon-lift" aria-hidden="true" />
                  <span>aastharealatorshomes.com</span>
                </a>
              </li>
              {BRAND_INFO.offices.map((office) => (
                <li
                  key={office.label}
                  className="flex items-start gap-2.5 text-white/80"
                >
                  <IconMapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent footer-icon-lift"
                    aria-hidden="true"
                  />
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(office.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent transition-colors"
                  >
                    {office.address}
                  </a>
                </li>
              ))}
              <li className="flex items-center gap-2.5 text-white/80">
                <IconClock className="h-4 w-4 shrink-0 text-accent footer-icon-lift" aria-hidden="true" />
                <span>{BRAND_INFO.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-8 text-xs text-white/70 sm:flex-row">
          <p>&copy; 2026 {BRAND_INFO.name}. All rights reserved.</p>
          <p className="text-center">
            Design And Developed By -{" "}
            <a
              href="https://www.zoomdigital.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-accent hover:text-accent-hover hover:underline transition-colors"
            >
              Zoom Digital
            </a>
          </p>
          <p className="hidden md:block text-right">
            Find Your Dream Home with Aastha Realators Homes
          </p>
        </div>
      </div>
    </footer>
  );
}
