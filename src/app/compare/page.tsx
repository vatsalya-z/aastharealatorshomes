"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCompare } from "@/context/CompareContext";
import { PropertySelectorModal } from "@/components/compare/PropertySelectorModal";
import { PageHero } from "@/components/common/PageHero";
import { Property } from "@/types/property";
import {
  IconArrowRight,
  IconCheck,
  IconMapPin,
  IconPlus,
  IconX,
  IconSparkles,
  IconRotateCw,
  IconSearch,
} from "@/components/Icons";

// Curated 2 and 3 Property Comparison Presets
const POPULAR_PRESETS = [
  {
    title: "Noida Expressway Luxury Trio",
    description: "Compare 3 benchmark high-rises on Noida Expressway",
    count: 3,
    corridor: "Noida Expressway",
    slugs: ["county-clove", "experion-saatori", "greatvalue-ekanam"],
  },
  {
    title: "Greater Noida Flagship Homes",
    description: "Compare 3 premier residential projects in Greater Noida",
    count: 3,
    corridor: "Greater Noida",
    slugs: ["godrej-properties-crown-residency", "godrej-properties-majesty", "crc-the-peridona"],
  },
  {
    title: "Jewar Airport Growth Corridor",
    description: "Compare 3 upcoming townships along Yamuna Expressway",
    count: 3,
    corridor: "Yamuna Expressway",
    slugs: ["arihant-seasons", "eldeco-ballads-of-bliss", "eldeco-echoes-of-eden"],
  },
  {
    title: "Ghaziabad Signature Developments",
    description: "Compare 2 high-demand residential addresses in Ghaziabad",
    count: 2,
    corridor: "Ghaziabad",
    slugs: ["au-cosmos-corner", "aditya-rosemont-residency-phase-01"],
  },
];

export default function ComparePage() {
  const {
    selectedSlugs,
    selectedProperties,
    allProperties,
    addToCompare,
    removeFromCompare,
    replaceInCompare,
    setCompareProperties,
    clearCompare,
  } = useCompare();

  // Modal State for Property Selector
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSlotIndex, setModalSlotIndex] = useState<number | null>(null);
  const [modalOldSlug, setModalOldSlug] = useState<string | null>(null);

  // Inline Browse Search & Filter State
  const [inlineSearch, setInlineSearch] = useState("");
  const [inlineCorridor, setInlineCorridor] = useState("All");

  // Mobile Table Scroll State (Hides swipe prompt after scroll)
  const [hasScrolledTable, setHasScrolledTable] = useState(false);

  // Determine slot count (minimum 3 slots displayed, 4th if 3 are filled or user desires)
  const slotCount = selectedProperties.length >= 3 ? 4 : 3;

  const count = selectedProperties.length;

  const openSelectorForSlot = (slotIndex: number, currentSlug?: string) => {
    setModalSlotIndex(slotIndex);
    setModalOldSlug(currentSlug || null);
    setIsModalOpen(true);
  };

  const handleSelectProperty = (property: Property) => {
    if (modalOldSlug) {
      replaceInCompare(modalOldSlug, property.slug);
    } else {
      addToCompare(property.slug);
    }
  };

  // Inline properties for instant selection when count < 2
  const inlineFilteredProperties = useMemo(() => {
    return allProperties
      .filter((p) => {
        if (inlineSearch.trim()) {
          const q = inlineSearch.toLowerCase();
          const matches =
            p.name.toLowerCase().includes(q) ||
            p.builder?.name.toLowerCase().includes(q) ||
            p.city.toLowerCase().includes(q) ||
            (p.locality && p.locality.toLowerCase().includes(q));
          if (!matches) return false;
        }
        if (inlineCorridor !== "All") {
          if (inlineCorridor === "Ghaziabad") {
            if (!p.city.includes("Ghazi")) return false;
          } else if (p.city !== inlineCorridor) {
            return false;
          }
        }
        return true;
      })
      .slice(0, 6);
  }, [allProperties, inlineSearch, inlineCorridor]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-foreground flex flex-col">
      <Navbar />

      <main className="flex-1 pb-16 lg:pb-24">
        {/* Universal Split Hero Section */}
        <PageHero
          id="compare-hero"
          breadcrumbs={[{ name: "Compare Properties", url: "/compare" }]}
          eyebrow="SMART PROPERTY COMPARISON TOOL"
          titlePrefix="Compare Properties"
          titleHighlight="Side-by-Side"
          animatedWords={[
            "Compare Smarter",
            "Choose Better",
            "Evaluate Confidently",
            "Side-by-Side Analysis",
          ]}
          description="Select 2 or 3 residential projects to compare prices, floor plan configurations, RERA compliance, amenities and metro proximity side by side."
          primaryCta={
            count >= 2
              ? { label: "View Comparison Matrix", href: "#comparison-matrix" }
              : { label: "Select Properties Below", href: "#selection-slots" }
          }
          secondaryCta={{
            label: "Explore Properties",
            href: "/properties",
          }}
          supportingLine="Objective 5-factor analysis for informed homebuying decisions"
          imageSrc="/images/compare-hero-hdr.jpg"
          imageAlt="Aastha Realators Homes Twin Tower Symmetrical Architecture for Side-by-Side Comparison"
          imagePriority={true}
        >
          {/* Status Badges & Quick Reset Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-3.5 py-1.5 text-xs font-bold text-[var(--primary)] shadow-2xs">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
              {count} of {slotCount} Properties Selected
            </span>

            {count > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
              >
                Clear Selection
              </button>
            )}
          </div>
        </PageHero>

        {/* Content Container */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-10 space-y-12">
          {/* SECTION 1: INTERACTIVE PROPERTY SELECTION SLOTS */}
          <section
            id="selection-slots"
            className="rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
              <div>
                <span className="inline-block text-xs font-semibold tracking-wider text-accent uppercase">
                  Step 1: Select Properties
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-foreground mt-1">
                  Choose Properties to Compare (2 or 3 Properties)
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Click on an empty slot below to choose a property, or click &ldquo;Change&rdquo; to swap.
                </p>
              </div>

              {count < 2 ? (
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-4 py-2 text-xs font-semibold text-amber-800 self-start sm:self-auto">
                  <span className="flex h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                  Select at least 2 properties to generate comparison
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs font-semibold text-emerald-800 self-start sm:self-auto">
                  <IconCheck className="h-4 w-4 text-emerald-600" />
                  {count} properties ready for comparison!
                </div>
              )}
            </div>

            {/* Slots Grid */}
            <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 gap-3.5 min-[480px]:gap-4 md:gap-6 mt-6">
              {Array.from({ length: 3 }).map((_, index) => {
                const property = selectedProperties[index];

                if (property) {
                  return (
                    <div
                      key={property.slug}
                      className="card group card-selected"
                      aria-selected="true"
                    >
                      {/* Top Image Area */}
                      <div className="card-image-wrapper">
                        <Image
                          src={property.image || "/images/properties/default-prop.jpg"}
                          alt={property.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="card-image"
                        />
                        <div aria-hidden="true" className="card-image-overlay" />
                        <span className="card-badge">
                          Slot {index + 1} • {property.city}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCompare(property.slug)}
                          className="card-check-badge hover:bg-rose-600 transition-colors cursor-pointer"
                          title="Remove property"
                        >
                          <IconX className="h-3.5 w-3.5 text-white" />
                        </button>
                      </div>

                      {/* Card Body */}
                      <div className="card-body">
                        <h3 className="card-title line-clamp-1">
                          {property.name}
                        </h3>

                        <p className="card-meta line-clamp-1">
                          {property.builder?.name ? `${property.builder.name} • ` : ""}{property.locality ? `${property.locality}, ` : ""}{property.city}
                        </p>

                        <div className="card-details">
                          <div className="card-price">
                            {property.priceRangeLabel || `₹${property.priceLakh || 1.5} Cr`}
                          </div>
                          <div className="card-info">
                            {property.configs || "3-4 BHK"} · {property.possession || "Ready to Move"}
                          </div>
                        </div>

                        {/* Centered Actions */}
                        <div className="mt-auto pt-4 flex flex-col items-center gap-2.5 w-full">
                          <button
                            type="button"
                            onClick={() => openSelectorForSlot(index, property.slug)}
                            className="card-btn w-full max-w-[200px]"
                          >
                            <IconRotateCw className="h-3.5 w-3.5" />
                            <span>Change Property</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCompare(property.slug)}
                            className="text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors py-1 cursor-pointer"
                          >
                            Remove from Comparison
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                }

                {/* Empty Slot */}
                return (
                  <button
                    key={`empty-slot-${index}`}
                    type="button"
                    onClick={() => openSelectorForSlot(index)}
                    className="card group border-2 border-dashed border-border bg-bg/50 p-6 flex flex-col items-center justify-center text-center cursor-pointer min-h-[360px]"
                  >
                    <div className="card-icon-box mb-4">
                      <IconPlus className="h-7 w-7 text-primary" />
                    </div>

                    <span className="card-badge relative top-auto left-auto mb-2">
                      Slot {index + 1}
                    </span>

                    <h3 className="card-title mt-1">
                      + Select Property {index + 1}
                    </h3>

                    <p className="card-meta max-w-[220px]">
                      Click to choose from 54+ verified projects across Delhi NCR corridors
                    </p>

                    <span className="card-btn mt-auto">
                      <span>Choose Property</span>
                      <IconArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Optional 4th Property Slot (if 3 properties are already chosen) */}
            {selectedProperties.length >= 3 && (
              <div className="mt-6 pt-5 border-t border-[var(--border)] flex items-center justify-between">
                {selectedProperties[3] ? (
                  <div className="flex items-center gap-3 w-full bg-[var(--row-stripe)]/50 rounded-2xl p-3 border border-[var(--border)]">
                    <span className="rounded-full bg-primary px-3 py-0.5 text-xs font-bold text-white">
                      Property 4
                    </span>
                    <strong className="text-sm font-bold text-foreground">
                      {selectedProperties[3].name} ({selectedProperties[3].city})
                    </strong>
                    <div className="ml-auto flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openSelectorForSlot(3, selectedProperties[3].slug)}
                        className="rounded-full border border-primary/30 bg-white px-3 py-1 text-xs font-semibold text-primary hover:bg-white"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCompare(selectedProperties[3].slug)}
                        className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openSelectorForSlot(3)}
                    className="inline-flex items-center gap-2 rounded-full border border-dashed border-primary/50 bg-[var(--bg)] px-5 py-2.5 text-xs font-bold text-primary hover:bg-primary hover:text-white transition-all shadow-xs"
                  >
                    <IconPlus className="h-4 w-4" />
                    Add a 4th Property to Compare
                  </button>
                )}
              </div>
            )}
          </section>

          {/* SECTION 2: 1-CLICK POPULAR COMPARISON PRESETS */}
          <section className="rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8 shadow-sm">
            <div className="mx-auto max-w-2xl text-center mb-6">
              <div className="inline-flex items-center gap-2 mb-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[var(--row-stripe)] text-primary">
                  <IconSparkles className="h-4 w-4" />
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-foreground">
                  Quick Compare: Popular 2 &amp; 3 Property Matchups
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Compare handpicked developments across high-growth corridors with a single click:
              </p>
            </div>

            <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 min-[480px]:gap-4">
              {POPULAR_PRESETS.map((preset) => (
                <div
                  key={preset.title}
                  className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5 transition-all duration-200 hover:border-primary/50 hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-white">
                        {preset.corridor}
                      </span>
                      <span className="text-[11px] font-semibold text-muted-foreground">
                        {preset.count} Properties
                      </span>
                    </div>

                    <h3 className="text-sm font-extrabold text-foreground group-hover:text-primary transition-colors">
                      {preset.title}
                    </h3>

                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {preset.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setCompareProperties(preset.slugs);
                      const el = document.getElementById("comparison-matrix");
                      if (el) {
                        el.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-primary hover:bg-primary-hover py-2 text-xs font-bold text-white transition-all shadow-xs"
                  >
                    Compare These {preset.count} Projects
                    <IconArrowRight className="h-3.5 w-3.5 text-white" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* SECTION 3: INLINE PROPERTY BROWSER (If user has < 2 properties selected) */}
          {count < 2 && (
            <section className="rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col items-center text-center gap-4 pb-6 border-b border-[var(--border)]">
                <div>
                  <span className="inline-block text-xs font-semibold tracking-wider text-accent uppercase">
                    Browse &amp; Pick Directly
                  </span>
                  <h2 className="text-lg sm:text-xl font-extrabold text-foreground mt-0.5">
                    Select Properties Below to Compare
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 max-w-xl mx-auto">
                    Click &ldquo;+ Select to Compare&rdquo; on any project to fill your empty comparison slots.
                  </p>
                </div>

                {/* Corridor Tabs */}
                <div className="flex items-center justify-center gap-1 overflow-x-auto text-xs scrollbar-none max-w-full">
                  {["All", "Noida Expressway", "Greater Noida West", "Yamuna Expressway", "Ghaziabad"].map(
                    (corridor) => (
                      <button
                        key={corridor}
                        type="button"
                        onClick={() => setInlineCorridor(corridor)}
                        className={`shrink-0 rounded-full px-3 py-1 font-medium transition-all ${
                          inlineCorridor === corridor
                            ? "bg-primary text-white font-semibold shadow-xs"
                            : "bg-[var(--bg)] text-[var(--primary)] hover:bg-[var(--border)]"
                        }`}
                      >
                        {corridor}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Quick Search */}
              <div className="mt-4 relative max-w-md">
                <IconSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={inlineSearch}
                  onChange={(e) => setInlineSearch(e.target.value)}
                  placeholder="Quick search project or developer..."
                  className="w-full pl-9 pr-8 py-2 rounded-full border border-[var(--border)] bg-[var(--bg)] text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
                {inlineSearch && (
                  <button
                    type="button"
                    onClick={() => setInlineSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Quick Property Cards Grid */}
              <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 min-[480px]:gap-4 md:gap-6 mt-6">
                {inlineFilteredProperties.map((p) => {
                  const isSelected = selectedSlugs.includes(p.slug);

                  return (
                    <div
                      key={p.slug}
                      className={`flex items-center gap-3 rounded-2xl border p-3 transition-all ${
                        isSelected
                          ? "border-primary bg-primary/5 shadow-xs"
                          : "border-[var(--border)] bg-[var(--bg)] hover:border-primary/40 hover:bg-white hover:shadow-xs"
                      }`}
                    >
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                        <Image
                          src={p.image || "/images/properties/default-prop.jpg"}
                          alt={p.name}
                          fill
                          className="object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] font-bold text-primary uppercase truncate">
                          {p.builder?.name}
                        </div>
                        <h4 className="text-xs font-bold text-foreground truncate">
                          {p.name}
                        </h4>
                        <div className="text-[11px] font-extrabold text-foreground mt-0.5">
                          {p.priceRangeLabel}
                        </div>
                      </div>

                      <div className="shrink-0">
                        {isSelected ? (
                          <button
                            type="button"
                            onClick={() => removeFromCompare(p.slug)}
                            className="rounded-full bg-emerald-100 text-emerald-800 px-3 py-1 text-[11px] font-bold flex items-center gap-1 hover:bg-rose-100 hover:text-rose-700 transition-colors"
                            title="Click to remove"
                          >
                            <IconCheck className="h-3 w-3" /> Added
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addToCompare(p.slug)}
                            className="rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-white shadow-xs hover:bg-primary/90 transition-all hover:scale-102"
                          >
                            + Compare
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* SECTION 4: FULL SIDE-BY-SIDE COMPARISON TABLE */}
          <section id="comparison-matrix" className="space-y-6 pt-4 scroll-mt-24">
            <div className="mx-auto max-w-2xl text-center mb-6">
              <span className="inline-block text-xs font-semibold tracking-wider text-accent uppercase">
                Step 2: Deep Analysis
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground mt-0.5">
                Side-by-Side Property Comparison Matrix
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                {count >= 2
                  ? `Evaluating ${count} projects across 5 objective pillars: pricing, RERA compliance, layout efficiency, builder delivery records, and transit connectivity.`
                  : "Compare projects side-by-side across pricing benchmarks, floor plans, RERA approvals, amenities, and metro transit distances."}
              </p>

              {count >= 2 ? (
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  {count < 4 && (
                    <button
                      type="button"
                      onClick={() => openSelectorForSlot(count)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-white px-4 py-2 text-xs font-bold text-primary hover:bg-[var(--row-stripe)] shadow-xs transition-all"
                    >
                      <IconPlus className="h-3.5 w-3.5" />
                      Add Another Property
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={clearCompare}
                    className="rounded-full bg-rose-50 border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              ) : null}
            </div>

            {count >= 2 ? (
              <>
                {/* Mobile swipe helper */}
                <div className="flex items-center justify-between text-xs text-muted-foreground lg:hidden px-1">
                  <span>← Swipe horizontally to review all columns →</span>
                  <span className="font-semibold text-primary">{count} Properties</span>
                </div>

                {/* Comprehensive Comparison Table */}
                <div
                  className="relative overflow-x-auto rounded-2xl sm:rounded-3xl border border-[var(--border)] bg-surface shadow-xs"
                  style={{ WebkitOverflowScrolling: "touch", scrollSnapType: "x proximity" }}
                  onScroll={() => {
                    if (!hasScrolledTable) setHasScrolledTable(true);
                  }}
                >
                  {/* Mobile "Swipe to compare" hint */}
                  {!hasScrolledTable && (
                    <div className="lg:hidden flex items-center justify-between py-2 px-4 bg-accent/20 border-b border-accent/30 text-primary text-xs font-bold">
                      <span className="flex items-center gap-1.5">
                        <span>👉 Swipe horizontally to compare properties</span>
                      </span>
                      <span className="text-[10px] text-muted font-normal">(Auto-hides on swipe)</span>
                    </div>
                  )}
                  <table className="compare-table is-visible is-revealed w-full min-w-[620px] sm:min-w-[760px] border-collapse text-left text-xs">
                  {/* Sticky Table Header: Property Cards Columns */}
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--bg)]">
                      <th className="sticky left-0 z-30 w-36 sm:w-48 min-w-[130px] sm:min-w-[190px] bg-surface p-3.5 sm:p-5 font-bold uppercase tracking-wider text-muted-foreground border-r border-[var(--border)] shadow-xs">
                        Specifications
                      </th>

                      {selectedProperties.map((p, pIndex) => (
                        <th
                          key={p.slug}
                          className="min-w-[150px] sm:min-w-[260px] p-3.5 sm:p-5 align-top border-r border-[var(--border)] last:border-r-0"
                        >
                          <div className="flex flex-col space-y-3">
                            {/* Card Thumbnail */}
                            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-muted">
                              <Image
                                src={p.image || "/images/properties/default-prop.jpg"}
                                alt={p.name}
                                fill
                                className="object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => removeFromCompare(p.slug)}
                                className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs hover:bg-rose-600 transition-colors"
                                title={`Remove ${p.name}`}
                                aria-label={`Remove ${p.name}`}
                              >
                                <IconX className="h-4 w-4" />
                              </button>
                            </div>

                            <div>
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold uppercase text-primary tracking-wider">
                                  {p.builder?.name}
                                </span>
                                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                                  Slot {pIndex + 1}
                                </span>
                              </div>
                              <h3 className="text-base font-extrabold text-foreground line-clamp-1 mt-0.5">
                                {p.name}
                              </h3>
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                <IconMapPin className="h-3 w-3 text-primary shrink-0" />
                                {p.locality ? `${p.locality}, ` : ""}{p.city}
                              </p>
                              <div className="mt-2 text-sm font-extrabold text-primary">
                                {p.priceRangeLabel}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                              <Link
                                href={`/properties/${p.slug}`}
                                className="flex-1 inline-flex items-center justify-center gap-1 rounded-full bg-primary/10 hover:bg-primary py-2 text-xs font-semibold text-primary hover:text-white transition-colors"
                              >
                                View Details
                                <IconArrowRight className="h-3 w-3" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => openSelectorForSlot(pIndex, p.slug)}
                                className="inline-flex rounded-full border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-foreground hover:bg-[var(--bg)] transition-colors"
                                title="Swap this property"
                              >
                                Swap
                              </button>
                            </div>
                          </div>
                        </th>
                      ))}

                      {/* Add Slot Column if < 4 */}
                      {count < 4 && (
                        <th className="min-w-[200px] p-5 align-middle text-center bg-[var(--bg)]/50">
                          <button
                            type="button"
                            onClick={() => openSelectorForSlot(count)}
                            className="flex flex-col items-center justify-center w-full min-h-[220px] rounded-2xl border-2 border-dashed border-[var(--border)] bg-white p-4 text-center transition-all hover:border-primary hover:bg-primary/5 cursor-pointer"
                          >
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--row-stripe)] text-primary mb-2">
                              <IconPlus className="h-5 w-5" />
                            </div>
                            <span className="text-xs font-bold text-primary">
                              + Add {count + 1}th Property
                            </span>
                            <span className="text-[10px] text-muted-foreground mt-1">
                              Compare up to 4 projects
                            </span>
                          </button>
                        </th>
                      )}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[var(--border)]">
                    {/* SECTION: BASIC INFORMATION */}
                    <tr className="bg-[var(--row-stripe)]/60 font-extrabold text-primary">
                      <td colSpan={count + (count < 4 ? 2 : 1)} className="p-3.5 pl-5 uppercase tracking-wider text-[11px]">
                        1. Basic Project Information
                      </td>
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        Project Name
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 font-bold text-foreground border-r border-[var(--border)] last:border-r-0">
                          {p.name}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        Developer Group
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 text-primary font-semibold border-r border-[var(--border)] last:border-r-0">
                          {p.builder?.name || "Not Available"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        Corridor &amp; Locality
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 text-muted-foreground border-r border-[var(--border)] last:border-r-0">
                          {p.city}{p.locality ? ` (${p.locality})` : ""}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        Property Segment
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 text-foreground border-r border-[var(--border)] last:border-r-0">
                          {p.category} ({p.kind})
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        Price Range
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 font-extrabold text-primary border-r border-[var(--border)] last:border-r-0">
                          {p.priceRangeLabel}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>

                    {/* SECTION: CONFIGURATION & AREA */}
                    <tr className="bg-[var(--row-stripe)]/60 font-extrabold text-primary">
                      <td colSpan={count + (count < 4 ? 2 : 1)} className="p-3.5 pl-5 uppercase tracking-wider text-[11px]">
                        2. Configuration &amp; Area
                      </td>
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        Available BHKs
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 font-bold text-foreground border-r border-[var(--border)] last:border-r-0">
                          {p.configs || "Not Available"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        Site Land Area
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 text-muted-foreground border-r border-[var(--border)] last:border-r-0">
                          {p.areaAcres ? `${p.areaAcres} Acres` : "Not Available"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        Floor Plans Available
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 text-foreground border-r border-[var(--border)] last:border-r-0">
                          {p.floorPlans && p.floorPlans.length > 0 ? (
                            <span className="font-semibold text-emerald-700">
                              {p.floorPlans.length} Architectural Layouts
                            </span>
                          ) : (
                            "Upon Request"
                          )}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>

                    {/* SECTION: PROJECT STATUS */}
                    <tr className="bg-[var(--row-stripe)]/60 font-extrabold text-primary">
                      <td colSpan={count + (count < 4 ? 2 : 1)} className="p-3.5 pl-5 uppercase tracking-wider text-[11px]">
                        3. Project Scale &amp; RERA Compliance
                      </td>
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        Construction Status
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 font-semibold text-foreground border-r border-[var(--border)] last:border-r-0">
                          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-primary text-[11px] font-bold">
                            {p.possession}
                          </span>
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        Target Possession
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 text-muted-foreground border-r border-[var(--border)] last:border-r-0">
                          {p.possessionDate || "As per RERA"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        Towers &amp; Units
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 text-muted-foreground border-r border-[var(--border)] last:border-r-0">
                          {p.towers ? `${p.towers} Towers` : "Not Available"} • {p.totalUnits ? `${p.totalUnits} Units` : ""}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        UP-RERA Registration
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 font-mono text-[11px] text-muted-foreground border-r border-[var(--border)] last:border-r-0">
                          {p.reraId ? (
                            <span className="text-emerald-700 font-semibold">{p.reraId}</span>
                          ) : (
                            "Not Available"
                          )}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>

                    {/* SECTION: AMENITIES */}
                    <tr className="bg-[var(--row-stripe)]/60 font-extrabold text-primary">
                      <td colSpan={count + (count < 4 ? 2 : 1)} className="p-3.5 pl-5 uppercase tracking-wider text-[11px]">
                        4. Amenities &amp; Facilities
                      </td>
                    </tr>
                    {[
                      { key: "swimmingpool", label: "Swimming Pool" },
                      { key: "gym", label: "State-of-the-art Gym" },
                      { key: "clubhouse", label: "Luxury Clubhouse" },
                      { key: "cctvsecurity", label: "24/7 Security & CCTV" },
                      { key: "powerbackup", label: "100% Power Backup" },
                      { key: "sportscourt", label: "Sports Courts" },
                      { key: "garden", label: "Landscaped Gardens" },
                    ].map((amenity) => (
                      <tr key={amenity.key}>
                        <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                          {amenity.label}
                        </td>
                        {selectedProperties.map((p) => {
                          const hasAmenity =
                            (p.amenities && p.amenities[amenity.key]) ||
                            (p.amenityList && p.amenityList.some((a) => a.key.includes(amenity.key) && a.available));

                          return (
                            <td key={p.slug} className="p-3.5 border-r border-[var(--border)] last:border-r-0">
                              {hasAmenity ? (
                                <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700">
                                  <IconCheck className="h-4 w-4" /> Available
                                </span>
                              ) : (
                                <span className="text-muted-foreground">Standard</span>
                              )}
                            </td>
                          );
                        })}
                        {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                      </tr>
                    ))}

                    {/* SECTION: CONNECTIVITY */}
                    <tr className="bg-[var(--row-stripe)]/60 font-extrabold text-primary">
                      <td colSpan={count + (count < 4 ? 2 : 1)} className="p-3.5 pl-5 uppercase tracking-wider text-[11px]">
                        5. Arterial Connectivity &amp; Transit
                      </td>
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        Nearest Metro Station
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 text-foreground font-semibold border-r border-[var(--border)] last:border-r-0">
                          {p.location?.metroKm ? `${p.location.metroKm} km` : "Expressway Transit"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        Noida Int&apos;l Airport
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 text-muted-foreground border-r border-[var(--border)] last:border-r-0">
                          {p.location?.airportKm ? `${p.location.airportKm} km` : "Signal-Free Corridor"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        Leading Hospitals
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 text-muted-foreground border-r border-[var(--border)] last:border-r-0">
                          {p.location?.hospitalKm ? `${p.location.hospitalKm} km` : "5–10 Mins"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-white p-3.5 pl-5 font-bold text-foreground border-r border-[var(--border)]">
                        Top Tier Schools
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3.5 text-muted-foreground border-r border-[var(--border)] last:border-r-0">
                          {p.location?.schoolKm ? `${p.location.schoolKm} km` : "3–5 Mins"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>

                    {/* SECTION: FINAL ACTIONS */}
                    <tr className="bg-[var(--bg)]">
                      <td className="sticky left-0 bg-[var(--bg)] p-5 font-bold text-foreground border-r border-[var(--border)]">
                        Action
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-5 border-r border-[var(--border)] last:border-r-0">
                          <Link
                            href={`/properties/${p.slug}#enquire`}
                            className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-primary hover:bg-primary/90 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:-translate-y-0.5"
                          >
                            Schedule Site Tour
                            <IconArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      ))}
                      {count < 4 && <td className="p-5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            /* When count < 2: Empty/Prompt state inside Section 4 */
            <div className="rounded-2xl sm:rounded-3xl border border-[var(--border)] bg-surface p-6 sm:p-10 text-center shadow-xs">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15 text-accent mb-4">
                <IconSparkles className="h-7 w-7" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-foreground">
                {count === 1
                  ? "Add at least 1 more property to activate comparison"
                  : "Select 2 to 4 properties to view the side-by-side matrix"}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto">
                {count === 1
                  ? "You currently have 1 property selected. Add another to evaluate layouts, pricing, RERA data and amenities side-by-side."
                  : "Choose verified properties from above or instantly launch one of our curated popular comparison presets below:"}
              </p>

              {/* Quick Presets Grid */}
              <div className="mt-6 grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 min-[480px]:gap-3.5 max-w-4xl mx-auto text-left">
                {POPULAR_PRESETS.map((preset) => (
                  <button
                    key={preset.title}
                    type="button"
                    onClick={() => setCompareProperties(preset.slugs)}
                    className="group flex flex-col justify-between p-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:border-accent hover:bg-surface transition-all text-left cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
                          {preset.corridor}
                        </span>
                        <span className="text-[10px] font-semibold text-muted-foreground">
                          {preset.count} Projects
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-foreground group-hover:text-primary transition-colors">
                        {preset.title}
                      </h4>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-primary group-hover:text-accent">
                      Load Comparison →
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => openSelectorForSlot(count)}
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-xs font-bold text-white shadow-xs hover:bg-accent-hover transition-all active:scale-98"
                >
                  <IconPlus className="h-4 w-4" />
                  Browse &amp; Add Property
                </button>
              </div>
            </div>
          )}
        </section>
        </div>
      </main>

      {/* Property Selector Modal */}
      <PropertySelectorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelectProperty={handleSelectProperty}
        allProperties={allProperties}
        alreadySelectedSlugs={selectedSlugs}
        currentPropertySlug={modalOldSlug}
        slotIndex={modalSlotIndex}
      />

      <Footer />
    </div>
  );
}
