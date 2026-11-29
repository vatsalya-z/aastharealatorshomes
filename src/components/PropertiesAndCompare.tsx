"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  IconArrowRight,
  IconCheck,
  IconCompare,
  IconTrain,
  IconX,
} from "@/components/Icons";
import {
  FEATURED_PROPERTIES,
  type PropertyItem,
} from "@/data/homepage";
import { RegionalConnectivitySection } from "@/components/RegionalConnectivitySection";

export function PropertiesAndCompare() {
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "gaurs-alaris",
    "lnt-green-reserve",
    "sobha-aurum",
  ]);
  const [activeProperty, setActiveProperty] = useState<PropertyItem | null>(
    null
  );
  const modalRef = useRef<HTMLDialogElement>(null);

  const toggleCompare = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const openDetails = (property: PropertyItem) => {
    setActiveProperty(property);
    requestAnimationFrame(() => {
      modalRef.current?.showModal();
    });
  };

  const closeDetails = () => {
    modalRef.current?.close();
    setActiveProperty(null);
  };

  const comparedProperties = selectedIds
    .map((id) => FEATURED_PROPERTIES.find((p) => p.id === id))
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
              const isSelected = selectedIds.includes(property.id);

              return (
                <article
                  key={property.id}
                  className={`card group ${isSelected ? "card-selected" : ""}`}
                >
                  <div className="card-image-wrapper">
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
                  </div>

                  <div className="card-body">
                    <h3 className="card-title line-clamp-1">
                      {property.name}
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
                      <button
                        type="button"
                        onClick={() => openDetails(property)}
                        className="card-btn btn-shine w-full max-w-[200px]"
                      >
                        <span>View Details</span>
                        <IconArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleCompare(property.id)}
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
                className="card group"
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
                    {property.name}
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

                  <div className="mt-auto pt-3 flex justify-center w-full">
                    <a
                      href="#contact"
                      className="card-btn w-full max-w-[200px]"
                    >
                      <span>Enquire Project</span>
                      <IconArrowRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 text-center">
            <a
              href="#contact"
              className="btn-accent-gold btn-shine inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5"
            >
              Start Comparing
              <IconArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Accessible Property Quick-View Modal */}
      <dialog
        ref={modalRef}
        aria-labelledby="property-modal-title"
        className="ca-dialog w-full"
        onClose={() => setActiveProperty(null)}
        onClick={(e) => {
          if (e.target === modalRef.current) {
            closeDetails();
          }
        }}
      >
        {activeProperty && (
          <div className="overflow-y-auto max-h-[90dvh]">
            <div className="relative aspect-[16/9] w-full bg-muted">
              <Image
                src={activeProperty.image}
                alt={activeProperty.name}
                fill
                sizes="(max-width: 768px) 92vw, 672px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={closeDetails}
                aria-label="Close property details"
                autoFocus
                className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white shadow-md hover:bg-primary-hover"
              >
                <IconX className="h-5 w-5 text-white" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-muted px-3 py-1 text-xs font-semibold text-primary">
                    {activeProperty.status}
                  </span>
                  <h3
                    id="property-modal-title"
                    className="mt-2 text-2xl font-bold text-foreground"
                  >
                    {activeProperty.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    By {activeProperty.builder} · {activeProperty.sector},{" "}
                    {activeProperty.corridor}
                  </p>
                </div>
                <div className="text-right">
                  <span className="block text-xs text-muted-foreground">
                    Starting Price
                  </span>
                  <span className="font-display text-2xl font-bold text-primary">
                    {activeProperty.startingPrice}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm">
                <div>
                  <span className="block text-xs text-muted-foreground">
                    Configuration
                  </span>
                  <span className="font-semibold">{activeProperty.bhkConfig}</span>
                </div>
                <div>
                  <span className="block text-xs text-muted-foreground">
                    Area Range
                  </span>
                  <span className="font-semibold">{activeProperty.areaRange}</span>
                </div>
                <div>
                  <span className="block text-xs text-muted-foreground">
                    Scale
                  </span>
                  <span className="font-semibold">
                    {activeProperty.towers} · {activeProperty.units}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-muted-foreground">
                    Connectivity
                  </span>
                  <span className="font-semibold">
                    {activeProperty.metroDistance
                      ? `${activeProperty.metroDistance} to Metro`
                      : activeProperty.corridor}
                  </span>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                {activeProperty.amenitiesSummary}. {activeProperty.investmentNote}.
              </p>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeDetails}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
                >
                  Close
                </button>
                <a
                  href="#contact"
                  onClick={closeDetails}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-on-accent hover:bg-accent-hover shadow-xs"
                >
                  Inquire About Project
                  <IconArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
