import Image from "next/image";
import Link from "next/link";
import { IconArrowRight, IconMapPin } from "@/components/Icons";
import { POPULAR_LOCATIONS } from "@/data/homepage";

export function LocationsSection() {
  return (
    <section
      id="locations"
      className="ca-reveal border-t border-border bg-bg py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="reveal-up text-xs font-semibold tracking-[0.2em] text-accent uppercase">
            Trending NCR Localities
          </p>
          <div className="gold-accent-line reveal" aria-hidden="true" />
          <h2 className="reveal-up mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl" data-delay="100">
            Explore Properties in Prime Locations
          </h2>
          <p className="reveal-up mt-4 text-base text-muted-foreground sm:text-lg" data-delay="180">
            Explore verified residential corridors with strong infrastructure,
            expressway connectivity, and long-term appreciation.
          </p>
        </div>

        <div className="card-grid-reveal mt-12 grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5 min-[480px]:gap-4 md:gap-6">
          {POPULAR_LOCATIONS.map((loc) => (
            <Link
              key={loc.id}
              href={`/locations/${loc.id}`}
              className="card group"
            >
              <div className="card-image-wrapper">
                <Image
                  src={loc.image}
                  alt={`Residential developments in ${loc.name}, Delhi NCR`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                  loading="lazy"
                  className="card-image"
                />
                <div
                  aria-hidden="true"
                  className="card-image-overlay"
                />
                <span className="card-badge">
                  {loc.propertyCount} Properties
                </span>
              </div>

              <div className="card-body">
                <h3 className="card-title line-clamp-1">
                  {loc.name}
                </h3>
                <p className="card-meta flex items-center justify-center gap-1">
                  <IconMapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Prime NCR Corridor</span>
                </p>

                <div className="card-details">
                  <div className="card-info line-clamp-2 text-xs">
                    {loc.tagline}
                  </div>
                </div>

                <div className="mt-auto pt-4 flex justify-center w-full">
                  <span className="card-btn btn-shine w-full max-w-[180px] text-xs py-2 text-white">
                    <span>Explore Corridor</span>
                    <IconArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/locations"
            className="btn-primary-navy inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-8 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-primary-hover hover:-translate-y-0.5"
          >
            Explore All Locations
            <IconArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
