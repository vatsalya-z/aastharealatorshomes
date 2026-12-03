import Image from "next/image";
import Link from "next/link";
import {
  FaFacebookF,
  FaInstagram,
  FaYoutube,
} from "react-icons/fa6";
import {
  IconClock,
  IconGlobe,
  IconMail,
  IconMapPin,
  IconPhone,
} from "@/components/Icons";
import { BRAND_INFO, POPULAR_LOCATIONS } from "@/data/homepage";

const SOCIAL_LINKS = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/",
    icon: FaFacebookF,
    hoverClass: "hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white",
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/",
    icon: FaInstagram,
    hoverClass:
      "hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:border-transparent hover:text-white",
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/",
    icon: FaYoutube,
    hoverClass: "hover:bg-[#FF0000] hover:border-[#FF0000] hover:text-white",
  },
];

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
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4 md:gap-10">
          {/* Brand Column (About Us) */}
          <div className="reveal-up col-span-2 md:col-span-1 lg:col-span-1 space-y-4 flex flex-col items-center text-center md:items-start md:text-left" data-delay="0">
            <div className="inline-flex rounded-xl bg-white/95 px-3 py-1.5 shadow-sm">
              <Image
                src="/images/logo.png"
                alt="Aastha Realators Homes"
                width={200}
                height={46}
                loading="lazy"
                className="h-9 w-auto object-contain"
              />
            </div>

            <p className="text-sm leading-relaxed text-white/80 max-w-md mx-auto md:max-w-none md:mx-0">
              {BRAND_INFO.footerDescription}
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 pt-1">
              {SOCIAL_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.name}
                    title={item.name}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/85 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${item.hoverClass}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div className="reveal-up col-span-1" data-delay="120">
            <h3 className="text-sm font-bold tracking-wider text-white uppercase">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs sm:text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/80 transition-colors hover:text-accent link-underline-grow inline-block"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Locations */}
          <div className="reveal-up col-span-1" data-delay="240">
            <h3 className="text-sm font-bold tracking-wider text-white uppercase">
              Popular Locations
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs sm:text-sm">
              {POPULAR_LOCATIONS.map((loc) => (
                <li key={loc.id}>
                  <Link
                    href={`/locations/${loc.id}`}
                    className="text-white/80 transition-colors hover:text-accent link-underline-grow inline-block"
                  >
                    <span>{loc.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="reveal-up col-span-2 md:col-span-1 lg:col-span-1" data-delay="360">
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
