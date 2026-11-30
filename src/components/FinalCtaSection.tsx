import Image from "next/image";
import Link from "next/link";
import { IconArrowRight, IconPhone } from "@/components/Icons";

export function FinalCtaSection() {
  return (
    <section
      id="cta"
      className="relative overflow-hidden bg-primary py-20 sm:py-24 lg:py-28"
    >
      <Image
        src="/images/cta-luxury-interior.jpg"
        alt="Aastha Realators Homes — Luxury apartment sky-lounge overlooking modern Delhi NCR skyline at dusk"
        fill
        sizes="100vw"
        loading="lazy"
        className="object-cover object-center parallax-bg brightness-95"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-primary/75 via-primary/50 to-primary/80"
      />

      <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <p className="reveal-up text-xs font-semibold tracking-[0.2em] text-accent uppercase drop-shadow-sm">
          Ready To Take The Next Step?
        </p>
        <div className="gold-accent-line reveal" aria-hidden="true" />
        <h2 className="reveal-up mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl drop-shadow-md" data-delay="100">
          Let&apos;s Find Your Perfect Home
        </h2>
        <p className="reveal-up mx-auto mt-5 max-w-xl text-base leading-relaxed text-white sm:text-lg drop-shadow-sm" data-delay="180">
          Take the next step towards your dream property with Aastha Realators Homes.
        </p>

        <div className="reveal-up mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row" data-delay="240">
          <Link
            href="/properties"
            className="btn-accent-gold btn-shine inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold text-white shadow-xs active:scale-97 cursor-pointer"
            style={{ backgroundColor: "#0F2A4A", color: "#FFFFFF" }}
          >
            <span style={{ color: "#FFFFFF" }}>Explore Properties</span>
            <IconArrowRight className="h-4 w-4 text-white" aria-hidden="true" style={{ color: "#FFFFFF" }} />
          </Link>

          <Link
            href="/contact"
            className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/50 bg-white/15 px-8 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/25 active:scale-97 cursor-pointer"
            style={{ color: "#FFFFFF" }}
          >
            <IconPhone className="h-4 w-4 text-accent" aria-hidden="true" />
            <span style={{ color: "#FFFFFF" }}>Contact Us</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
