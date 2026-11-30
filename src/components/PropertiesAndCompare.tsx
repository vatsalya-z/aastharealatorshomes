"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  IconArrowRight,
  IconCheck,
  IconCompare,
  IconTrain,
} from "@/components/Icons";
import {
  FEATURED_PROPERTIES,
  type PropertyItem,
} from "@/data/homepage";
import { useCompare } from "@/context/CompareContext";
import { RegionalConnectivitySection } from "@/components/RegionalConnectivitySection";

export function PropertiesAndCompare() {
  const { isInCompare, toggleCompare: globalToggleCompare } = useCompare();
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "gaurs-alaris",
    "lnt-green-reserve",
    "sobha-aurum",
  ]);

  const handleToggleCompare = (property: PropertyItem) => {
    try {
      globalToggleCompare(property.slug);
    } catch {
    }

    setSelectedIds((prev) => {
      if (prev.includes(property.id)) {
        if (prev.length <= 2) return prev;
        return prev.filter((item) => item !== property.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), property.id];
      }
      return [...prev, property.id];
    });
  };

  const comparedProperties = selectedIds
    .map((id) => FEATURED_PROPERTIES.find((p) => p.id === id || p.slug === id))
    .filter((p): p is PropertyItem => Boolean(p));

  return (
    <>
      {/* Section 4: Featured Properties */}
      <section
        id="properties"
        className="ca-reveal border-t border-border bg-bg py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="reveal-up text-xs font-semibold tracking-[0.2em] text-accent uppercase">
              Featured NCR Developments
            </p>
            <div className="gold-accent-line reveal" aria-hidden="true" />
            <h2 className="reveal-up mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl" data-delay="100">
              Explore Properties That Match Your Lifestyle
            </h2>
            <p className="reveal-up mt-4 text-base text-muted-foreground sm:text-lg" data-delay="180">
              Explore residential developments across Noida Expressway,
              Greater Noida, Ghaziabad, and Yamuna Expressway.
            </p>
          </div>

          <div className="card-grid card-grid-reveal mt-12">
            {FEATURED_PROPERTIES.map((property) => {
              const isSelected =
                selectedIds.includes(property.id) || isInCompare(property.slug);

              return (
                <article
                  key={property.id}
                  className={`card group is-visible is-revealed ${isSelected ? "card-selected" : ""}`}
                >
                  <Link
                    href={`/properties/${property.slug}`}
                    className="card-image-wrapper block"
                  >
                    <Image
                      src={property.image}
                      alt={`${property.name} by ${property.builder} in ${property.sector}, ${property.corridor}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      loading="lazy"
                      className="card-image"
                    />
                    <div aria-hidden="true" className="card-image-overlay" />
                    <span className="card-badge">
                      {property.status}
                    </span>
                    {isSelected && (
                      <div className="card-check-badge">
                        <IconCheck className="h-4 w-4" />
                      </div>
                    )}
                  </Link>

                  <div className="card-body">
                    <h3 className="card-title line-clamp-1">
                      <Link
                        href={`/properties/${property.slug}`}
                        className="hover:text-accent transition-colors"
                      >
                        {property.name}
                      </Link>
                    </h3>

                    <p className="card-meta line-clamp-1">
                      {property.builder} • {property.sector}, {property.corridor}
                    </p>

                    <div className="card-details">
                      <div className="card-price">
                        {property.startingPrice}
                      </div>
                      <div className="card-info">
                        {property.bhkConfig} · {property.areaRange}
                      </div>
                    </div>

                    <div className="mt-auto pt-4 flex flex-col items-center gap-2.5 w-full">
                      <Link
                        href={`/properties/${property.slug}`}
                        className="card-btn btn-shine w-full max-w-[200px]"
                      >
                        <span>View Details</span>
                        <IconArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleToggleCompare(property)}
                        aria-pressed={isSelected}
                        className="text-xs font-semibold text-muted hover:text-primary transition-colors py-1 cursor-pointer flex items-center gap-1.5"
                      >
                        {isSelected ? (
                          <>
                            <IconCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                            <span className="text-primary font-bold">Selected for Compare</span>
                          </>
                        ) : (
                          <>
                            <IconCompare className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Add to Compare</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="reveal-up mt-12 text-center" data-delay="200">
            <Link
              href="/properties"
              className="btn-primary-navy inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-8 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-primary-hover"
            >
              Explore All 54+ NCR Properties
              <IconArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 5: The Aastha Realators Homes Advantage — Regional Connectivity & Access */}
      <RegionalConnectivitySection />

      {/* Section 6: Smart Property Comparison */}
      <section
        id="compare"
        className="ca-reveal border-t border-border bg-surface py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="reveal-up text-xs font-semibold tracking-[0.2em] text-accent uppercase">
              Smart Comparison Engine
            </p>
            <div className="gold-accent-line reveal" aria-hidden="true" />
            <h2 className="reveal-up mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl" data-delay="100">
              Find the Right Property with Confidence
            </h2>
            <p className="reveal-up mt-4 text-base text-muted-foreground sm:text-lg" data-delay="180">
              Stack homes side-by-side and evaluate every project across 5 key
              decision factors. Select &ldquo;Compare&rdquo; on any property
              above to update this view.
            </p>
          </div>

          {/* Side-by-Side Property Cards */}
          <div className="mt-10 card-grid card-grid-reveal">
            {comparedProperties.map((property) => (
              <article
                key={property.id}
                className="card group is-visible is-revealed"
              >
                <div className="card-body">
                  <div className="flex items-center justify-between pb-3 mb-1 border-b border-border">
                    <span className="card-badge relative top-auto left-auto">
                      Score {property.score}/100
                    </span>
                    <span className="text-xs font-semibold text-muted">
                      {property.builder}
                    </span>
                  </div>

                  <h3 className="card-title mt-2">
                    <Link
                      href={`/properties/${property.slug}`}
                      className="hover:text-accent transition-colors"
                    >
                      {property.name}
                    </Link>
                  </h3>

                  <p className="card-meta">
                    {property.sector}
                  </p>

                  <div className="card-details">
                    <div className="card-price">
                      {property.startingPrice}
                    </div>
                    <div className="card-info">
                      {property.bhkConfig} · {property.areaRange}
                    </div>
                  </div>

                  <dl className="divide-y divide-border/70 text-xs text-left my-4">
                    <div className="py-2.5">
                      <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Amenities
                      </dt>
                      <dd className="mt-0.5 text-text">
                        {property.amenitiesSummary}
                      </dd>
                    </div>

                    <div className="py-2.5">
                      <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Location &amp; Transit
                      </dt>
                      <dd className="mt-0.5 flex items-start gap-1.5 text-text">
                        <IconTrain
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <span>{property.connectivitySummary}</span>
                      </dd>
                    </div>

                    <div className="pt-2.5">
                      <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Investment Outlook
                      </dt>
                      <dd className="mt-0.5 font-medium text-text">
                        {property.investmentNote}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-auto pt-3 flex flex-col items-center gap-2 w-full">
                    <Link
                      href={`/properties/${property.slug}`}
                      className="card-btn w-full max-w-[200px]"
                    >
                      <span>View Details</span>
                      <IconArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/compare"
              className="btn-accent-gold btn-shine inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5"
            >
              Start Full Comparison
              <IconArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
