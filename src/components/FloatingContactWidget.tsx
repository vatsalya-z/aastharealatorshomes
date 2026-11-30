"use client";

import { usePathname } from "next/navigation";
import { FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import { BRAND_INFO } from "@/data/homepage";
import { recordEvent } from "@/lib/tracking";

export function FloatingContactWidget() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  const whatsappUrl = `https://wa.me/919891321123?text=${encodeURIComponent(
    "Hello Aastha Realators Homes, I would like to inquire about residential properties in NCR."
  )}`;

  return (
    <aside
      aria-label="Direct Quick Contact Options"
      className="fixed z-40 hidden md:flex flex-col items-end gap-3 bottom-7 right-7"
    >
      {/* Call Button (Desktop only) */}
      <a
        href={BRAND_INFO.phoneHref}
        onClick={() => recordEvent("contact_click", { pageUrl: pathname, propertyName: "Phone Helpline" })}
        aria-label={`Call Aastha Realators Homes at ${BRAND_INFO.phone}`}
        className="group relative hidden md:flex h-13 w-13 items-center justify-center rounded-full border border-border bg-primary text-accent shadow-xs transition-all duration-300 hover:scale-108 hover:border-accent hover:bg-primary-hover active:scale-95"
      >
        <span className="sr-only">Call Us</span>
        <FaPhoneAlt className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
      </a>

      {/* Floating WhatsApp Button (56px circle, bottom right, official WhatsApp green with white icon) */}
      <a
        href={whatsappUrl}
        onClick={() => recordEvent("contact_click", { pageUrl: pathname, propertyName: "WhatsApp Support" })}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Aastha Realators Homes on WhatsApp"
        className="group relative flex h-14 w-14 min-h-[56px] min-w-[56px] items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_4px_16px_rgba(37,211,102,0.4)] transition-all duration-300 hover:scale-108 hover:bg-[#20ba59] active:scale-95"
      >
        <span className="sr-only">Chat on WhatsApp</span>

        {/* Pulsing online badge */}
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 flex h-4 w-4"
        >
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-75" />
          <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-white bg-[#25D366]" />
        </span>

        <FaWhatsapp className="h-7 w-7 transition-transform duration-300 group-hover:scale-110 text-white" />
      </a>
    </aside>
  );
}
