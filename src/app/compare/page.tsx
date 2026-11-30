 "use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCompare } from "@/context/CompareContext";
import { PropertySelectorModal } from "@/components/compare/PropertySelectorModal";
import { PageHero } from "@/components/common/PageHero";
import { BRAND_INFO } from "@/data/homepage";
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
        {/* Universal Split Hero Section - Exchanged with About Hero */}
        <PageHero
          id="compare-hero"
          breadcrumbs={[{ name: "Compare Properties", url: "/compare" }]}
          eyebrow="OUR STORY & VALUES"
          titlePrefix="Building Trust,"
          titleHighlight="Finding Your Perfect Home"
          animatedWords={[
            "Your Property Journey",
            "Trust and Transparency",
            "Verified Guidance",
            "UP-RERA Certified",
          ]}
          description={BRAND_INFO.footerDescription}
          primaryCta={
            count >= 2
              ? { label: "View Comparison Matrix", href: "#comparison-matrix" }
              : { label: "Select Properties Below", href: "#selection-slots" }
          }
          secondaryCta={{
            label: "Explore Properties",
            href: "/properties",
          }}
          supportingLine={`UP-RERA Registration No: ${BRAND_INFO.reraNumber} • Certified NCR Advisory`}
          imageSrc="/images/about-hero.png"
          imageAlt="Aastha Realators Homes Panoramic Architectural View of Modern NCR Luxury Towers and Advisory Excellence"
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
                className="btn-badge-rose rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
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
                            style={{ color: "#e11d48" }}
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
                    <div className="card-slot-box card-slot-icon mb-4 w-14 h-14 rounded-2xl flex items-center justify-center transition-all">
                      <IconPlus className="h-7 w-7 text-primary" />
                    </div>

                    <span className="card-badge relative top-auto left-auto mb-2">
                      Slot {index + 1}
                    </span>

                    <h3 className="card-title mt-1 text-primary">
                      + Select Property {index + 1}
                    </h3>

                    <p className="card-meta max-w-[220px]">
                      Click to choose from 54+ verified projects across Delhi NCR corridors
                    </p>

                    <span className="card-btn mt-auto" style={{ backgroundColor: "#0F2A4A", color: "#ffffff" }}>
                      <span style={{ color: "#ffffff" }}>Choose Property</span>
                      <IconArrowRight className="h-3.5 w-3.5 text-white" />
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
                        className="btn-outline-navy rounded-full px-3 py-1 text-xs font-semibold cursor-pointer"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCompare(selectedProperties[3].slug)}
                        className="btn-badge-rose rounded-full px-3 py-1 text-xs font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openSelectorForSlot(3)}
                    className="btn-outline-navy inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-all shadow-xs cursor-pointer"
                  >
                    <IconPlus className="h-4 w-4" />
                    <span>Add a 4th Property to Compare</span>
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

            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
              {POPULAR_PRESETS.map((preset) => (
                <div
                  key={preset.title}
                  className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3 sm:p-5 transition-all duration-200 hover:border-primary/50 hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1.5 sm:mb-2">
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-white truncate max-w-[90px] sm:max-w-none">
                        {preset.corridor}
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground whitespace-nowrap">
                        {preset.count} Pts
                      </span>
                    </div>

                    <h3 className="text-xs sm:text-sm font-extrabold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {preset.title}
                    </h3>

                    <p className="text-[11px] sm:text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2 sm:line-clamp-none">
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
                    className="mt-3 sm:mt-4 inline-flex items-center justify-center gap-1 rounded-full bg-primary hover:bg-primary-hover py-1.5 sm:py-2 px-2 text-[10px] sm:text-xs font-bold text-white transition-all shadow-xs"
                  >
                    Compare {preset.count}
                    <IconArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-white" />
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
                <div className="flex items-center justify-center gap-1.5 overflow-x-auto text-xs scrollbar-none max-w-full py-1">
                  {["All", "Noida Expressway", "Greater Noida West", "Yamuna Expressway", "Ghaziabad"].map(
                    (corridor) => {
                      const isActive = inlineCorridor === corridor;
                      return (
                        <button
                          key={corridor}
                          type="button"
                          onClick={() => setInlineCorridor(corridor)}
                          className={`shrink-0 rounded-full px-3.5 py-1.5 font-semibold transition-all cursor-pointer text-xs border ${
                            isActive
                              ? "bg-primary !text-white border-primary shadow-xs"
                              : "bg-slate-100 !text-slate-800 border-slate-300 hover:bg-slate-200"
                          }`}
                        >
                          <span className={isActive ? "!text-white" : "!text-slate-800"}>{corridor}</span>
                        </button>
                      );
                    }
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs cursor-pointer"
                    style={{ color: "#64748b" }}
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
                            className="rounded-full bg-emerald-100 text-emerald-800 px-3 py-1 text-[11px] font-bold flex items-center gap-1 hover:bg-rose-100 hover:text-rose-700 transition-colors cursor-pointer"
                            title="Click to remove"
                            style={{ color: "#065f46", backgroundColor: "#d1fae5" }}
                          >
                            <IconCheck className="h-3 w-3" style={{ color: "#065f46" }} />
                            <span style={{ color: "#065f46" }}>Added</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addToCompare(p.slug)}
                            className="rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-white shadow-xs hover:bg-primary-hover transition-all hover:scale-102 cursor-pointer"
                            style={{ backgroundColor: "#0F2A4A", color: "#ffffff" }}
                          >
                            <span style={{ color: "#ffffff" }}>+ Compare</span>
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
              <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-foreground mt-0.5 px-2 break-words text-balance text-center">
                Side-by-Side Property Comparison Matrix
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1 px-2 leading-relaxed">
                {count >= 2
                  ? `Evaluating ${count} projects across 5 objective pillars: pricing, RERA compliance, layout efficiency, builder delivery records, and transit connectivity.`
                  : "Compare projects side-by-side across pricing benchmarks, floor plans, RERA approvals, amenities, and metro transit distances."}
              </p>

              {count >= 2 ? (
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  {count < 4 && (
                    <button
                      type="button"
                      onClick={() => openSelectorForSlot(count)}
                      className="btn-outline-navy inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold shadow-xs transition-all cursor-pointer"
                    >
                      <IconPlus className="h-3.5 w-3.5" />
                      <span>Add Another Property</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={clearCompare}
                    className="btn-badge-rose rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span>Clear All</span>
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
                    <div className="lg:hidden flex items-center justify-between py-2 px-3 sm:px-4 bg-accent/20 border-b border-accent/30 text-primary text-[11px] sm:text-xs font-bold">
                      <span className="flex items-center gap-1.5">
                        <span>👉 Swipe horizontally to compare properties</span>
                      </span>
                      <span className="text-[10px] text-muted font-normal">(Auto-hides on swipe)</span>
                    </div>
                  )}
                  <table className="compare-table is-visible is-revealed w-full min-w-[560px] sm:min-w-[760px] md:min-w-[860px] border-collapse text-left text-xs">
                  {/* Sticky Table Header: Property Cards Columns */}
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--bg)]">
                      <th className="sticky left-0 z-30 w-38 sm:w-52 min-w-[140px] sm:min-w-[210px] bg-white p-3 sm:p-5 font-bold uppercase tracking-wider text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] align-bottom">
                        <span className="text-[10px] sm:text-xs font-extrabold tracking-wider text-muted-foreground uppercase">
                          Specifications
                        </span>
                      </th>

                      {selectedProperties.map((p, pIndex) => (
                        <th
                          key={p.slug}
                          className="min-w-[190px] sm:min-w-[260px] p-3 sm:p-5 align-top border-r border-[var(--border)] last:border-r-0 bg-white"
                          style={{ scrollSnapAlign: "start" }}
                        >
                          <div className="flex flex-col space-y-2.5 sm:space-y-3">
                            {/* Card Thumbnail */}
                            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl sm:rounded-2xl border border-[var(--border)] bg-muted">
                              <Image
                                src={p.image || "/images/properties/default-prop.jpg"}
                                alt={p.name}
                                fill
                                sizes="(max-width: 640px) 200px, 260px"
                                className="object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => removeFromCompare(p.slug)}
                                className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs hover:bg-rose-600 transition-colors cursor-pointer"
                                title={`Remove ${p.name}`}
                                aria-label={`Remove ${p.name}`}
                              >
                                <IconX className="h-4 w-4" />
                              </button>
                            </div>

                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[10px] sm:text-[11px] font-bold uppercase text-primary tracking-wider truncate">
                                  {p.builder?.name}
                                </span>
                                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-primary shrink-0">
                                  Slot {pIndex + 1}
                                </span>
                              </div>
                              <h3 className="text-xs sm:text-base font-extrabold text-foreground leading-snug break-words">
                                {p.name}
                              </h3>
                              <p className="text-[11px] sm:text-xs text-muted-foreground flex items-start gap-1 leading-snug break-words">
                                <IconMapPin className="h-3 w-3 text-primary shrink-0 mt-0.5" />
                                <span>{p.locality ? `${p.locality}, ` : ""}{p.city}</span>
                              </p>
                              <div className="pt-1 text-xs sm:text-sm font-extrabold text-primary whitespace-nowrap">
                                {p.priceRangeLabel}
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-2 pt-1 w-full">
                              <Link
                                href={`/properties/${p.slug}`}
                                className="w-full sm:flex-1 inline-flex items-center justify-center gap-1 rounded-full bg-primary/10 hover:bg-primary py-1.5 sm:py-2 px-2 text-[11px] sm:text-xs font-semibold text-primary hover:text-white transition-colors text-center"
                              >
                                View Details
                                <IconArrowRight className="h-3 w-3 shrink-0" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => openSelectorForSlot(pIndex, p.slug)}
                                className="btn-outline-navy w-full sm:w-auto inline-flex items-center justify-center rounded-full px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer text-center"
                                title="Swap this property"
                              >
                                <span>Swap</span>
                              </button>
                            </div>
                          </div>
                        </th>
                      ))}

                      {/* Add Slot Column if < 4 */}
                      {count < 4 && (
                        <th className="min-w-[170px] sm:min-w-[200px] p-3 sm:p-5 align-middle text-center bg-[var(--bg)]/50">
                          <button
                            type="button"
                            onClick={() => openSelectorForSlot(count)}
                            className="flex flex-col items-center justify-center w-full min-h-[200px] sm:min-h-[220px] rounded-2xl border-2 border-dashed border-[var(--border)] bg-white p-3 sm:p-4 text-center transition-all hover:border-primary hover:bg-primary/5 cursor-pointer group"
                          >
                            <div className="card-slot-box card-slot-icon flex h-10 w-10 items-center justify-center rounded-xl mb-2 transition-colors">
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
                    <tr className="bg-[var(--row-stripe)]/80 font-extrabold text-primary border-t-2 border-b border-[var(--border)]">
                      <td colSpan={count + (count < 4 ? 2 : 1)} className="p-2.5 sm:p-3 pl-3 sm:pl-5 uppercase tracking-wider text-[11px] font-extrabold text-primary">
                        <span className="sticky left-3 sm:left-5 inline-flex items-center font-extrabold uppercase tracking-wider text-[11px] text-primary">
                          1. Basic Project Information
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        Project Name
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 text-xs sm:text-sm font-bold text-foreground border-r border-[var(--border)] last:border-r-0 leading-relaxed break-words">
                          {p.name}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        Developer Group
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 text-xs sm:text-sm text-primary font-semibold border-r border-[var(--border)] last:border-r-0 leading-relaxed break-words">
                          {p.builder?.name || "Not Available"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        Corridor &amp; Locality
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 text-xs text-muted-foreground border-r border-[var(--border)] last:border-r-0 leading-relaxed break-words">
                          {p.city}{p.locality ? ` (${p.locality})` : ""}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        Property Segment
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 text-xs text-foreground border-r border-[var(--border)] last:border-r-0 leading-relaxed break-words">
                          {p.category} ({p.kind})
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        Price Range
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 text-xs sm:text-sm font-extrabold text-primary border-r border-[var(--border)] last:border-r-0 whitespace-nowrap">
                          {p.priceRangeLabel}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>

                    {/* SECTION: CONFIGURATION & AREA */}
                    <tr className="bg-[var(--row-stripe)]/80 font-extrabold text-primary border-t-2 border-b border-[var(--border)]">
                      <td colSpan={count + (count < 4 ? 2 : 1)} className="p-2.5 sm:p-3 pl-3 sm:pl-5 uppercase tracking-wider text-[11px] font-extrabold text-primary">
                        <span className="sticky left-3 sm:left-5 inline-flex items-center font-extrabold uppercase tracking-wider text-[11px] text-primary">
                          2. Configuration &amp; Area
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        Available BHKs
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 text-xs font-bold text-foreground border-r border-[var(--border)] last:border-r-0 leading-relaxed break-words">
                          {p.configs || "Not Available"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        Site Land Area
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 text-xs text-muted-foreground border-r border-[var(--border)] last:border-r-0 leading-relaxed break-words">
                          {p.areaAcres ? `${p.areaAcres} Acres` : "Not Available"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        Floor Plans Available
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 text-xs text-foreground border-r border-[var(--border)] last:border-r-0 leading-relaxed break-words">
                          {p.floorPlans && p.floorPlans.length > 0 ? (
                            <span className="font-semibold text-emerald-700">
                              {p.floorPlans.length} Architectural Layouts
                            </span>
                          ) : (
                            "Upon Request"
                          )}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>

                    {/* SECTION: PROJECT STATUS */}
                    <tr className="bg-[var(--row-stripe)]/80 font-extrabold text-primary border-t-2 border-b border-[var(--border)]">
                      <td colSpan={count + (count < 4 ? 2 : 1)} className="p-2.5 sm:p-3 pl-3 sm:pl-5 uppercase tracking-wider text-[11px] font-extrabold text-primary">
                        <span className="sticky left-3 sm:left-5 inline-flex items-center font-extrabold uppercase tracking-wider text-[11px] text-primary">
                          3. Project Scale &amp; RERA Compliance
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        Construction Status
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 font-semibold text-foreground border-r border-[var(--border)] last:border-r-0 leading-relaxed">
                          <span className="inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-primary text-[10px] sm:text-[11px] font-bold whitespace-nowrap">
                            {p.possession}
                          </span>
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        Target Possession
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 text-xs text-muted-foreground border-r border-[var(--border)] last:border-r-0 leading-relaxed break-words">
                          {p.possessionDate || "As per RERA"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        Towers &amp; Units
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 text-xs text-muted-foreground border-r border-[var(--border)] last:border-r-0 leading-relaxed break-words">
                          {p.towers ? `${p.towers} Towers` : "Not Available"}{p.totalUnits ? ` • ${p.totalUnits} Units` : ""}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        UP-RERA Registration
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 font-mono text-[10px] sm:text-[11px] text-muted-foreground border-r border-[var(--border)] last:border-r-0 leading-relaxed break-words">
                          {p.reraId ? (
                            <span className="text-emerald-700 font-semibold break-all leading-tight">
                              {p.reraId}
                            </span>
                          ) : (
                            "Not Available"
                          )}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>

                    {/* SECTION: AMENITIES */}
                    <tr className="bg-[var(--row-stripe)]/80 font-extrabold text-primary border-t-2 border-b border-[var(--border)]">
                      <td colSpan={count + (count < 4 ? 2 : 1)} className="p-2.5 sm:p-3 pl-3 sm:pl-5 uppercase tracking-wider text-[11px] font-extrabold text-primary">
                        <span className="sticky left-3 sm:left-5 inline-flex items-center font-extrabold uppercase tracking-wider text-[11px] text-primary">
                          4. Amenities &amp; Facilities
                        </span>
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
                        <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                          {amenity.label}
                        </td>
                        {selectedProperties.map((p) => {
                          const hasAmenity =
                            (p.amenities && p.amenities[amenity.key]) ||
                            (p.amenityList && p.amenityList.some((a) => a.key.includes(amenity.key) && a.available));

                          return (
                            <td key={p.slug} className="p-3 sm:p-3.5 border-r border-[var(--border)] last:border-r-0 leading-relaxed">
                              {hasAmenity ? (
                                <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 text-xs">
                                  <IconCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" /> Available
                                </span>
                              ) : (
                                <span className="text-muted-foreground text-xs">Standard</span>
                              )}
                            </td>
                          );
                        })}
                        {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                      </tr>
                    ))}

                    {/* SECTION: CONNECTIVITY */}
                    <tr className="bg-[var(--row-stripe)]/80 font-extrabold text-primary border-t-2 border-b border-[var(--border)]">
                      <td colSpan={count + (count < 4 ? 2 : 1)} className="p-2.5 sm:p-3 pl-3 sm:pl-5 uppercase tracking-wider text-[11px] font-extrabold text-primary">
                        <span className="sticky left-3 sm:left-5 inline-flex items-center font-extrabold uppercase tracking-wider text-[11px] text-primary">
                          5. Arterial Connectivity &amp; Transit
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        Nearest Metro Station
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 text-xs sm:text-sm text-foreground font-semibold border-r border-[var(--border)] last:border-r-0 leading-relaxed break-words">
                          {p.location?.metroKm ? `${p.location.metroKm} km` : "Expressway Transit"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        Noida Int&apos;l Airport
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 text-xs text-muted-foreground border-r border-[var(--border)] last:border-r-0 leading-relaxed break-words">
                          {p.location?.airportKm ? `${p.location.airportKm} km` : "Signal-Free Corridor"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        Leading Hospitals
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 text-xs text-muted-foreground border-r border-[var(--border)] last:border-r-0 leading-relaxed break-words">
                          {p.location?.hospitalKm ? `${p.location.hospitalKm} km` : "5–10 Mins"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-20 bg-white p-3 sm:p-3.5 pl-3 sm:pl-5 text-xs font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug break-words">
                        Top Tier Schools
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-3.5 text-xs text-muted-foreground border-r border-[var(--border)] last:border-r-0 leading-relaxed break-words">
                          {p.location?.schoolKm ? `${p.location.schoolKm} km` : "3–5 Mins"}
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-3.5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>

                    {/* SECTION: FINAL ACTIONS */}
                    <tr className="bg-[var(--bg)]">
                      <td className="sticky left-0 z-20 bg-[var(--bg)] p-3 sm:p-5 font-bold text-foreground border-r border-[var(--border)] shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] text-xs">
                        Action
                      </td>
                      {selectedProperties.map((p) => (
                        <td key={p.slug} className="p-3 sm:p-5 border-r border-[var(--border)] last:border-r-0">
                          <Link
                            href={`/properties/${p.slug}#enquire`}
                            className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-primary hover:bg-primary-hover py-2 sm:py-2.5 px-2 text-[11px] sm:text-xs font-bold text-white shadow-md transition-all hover:-translate-y-0.5 text-center cursor-pointer"
                            style={{ color: "#ffffff" }}
                          >
                            <span>Schedule Site Tour</span>
                            <IconArrowRight className="h-3.5 w-3.5 shrink-0 text-white" />
                          </Link>
                        </td>
                      ))}
                      {count < 4 && <td className="p-3 sm:p-5 text-center text-muted-foreground bg-[var(--bg)]/30">—</td>}
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            /* When count < 2: Empty/Prompt state inside Section 4 */
            <div className="rounded-2xl sm:rounded-3xl border border-[var(--border)] bg-surface p-5 sm:p-10 text-center shadow-xs">
              <div className="mx-auto flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-accent/15 text-accent mb-4">
                <IconSparkles className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
              <h3 className="text-base sm:text-xl font-bold text-foreground px-2">
                {count === 1
                  ? "Add at least 1 more property to activate comparison"
                  : "Select 2 to 4 properties to view the side-by-side matrix"}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto px-2 leading-relaxed">
                {count === 1
                  ? "You currently have 1 property selected. Add another to evaluate layouts, pricing, RERA data and amenities side-by-side."
                  : "Choose verified properties from above or instantly launch one of our curated popular comparison presets below:"}
              </p>

              {/* Quick Presets Grid */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-2 lg:grid-cols-4 max-w-4xl mx-auto text-left">
                {POPULAR_PRESETS.map((preset) => (
                  <button
                    key={preset.title}
                    type="button"
                    onClick={() => setCompareProperties(preset.slugs)}
                    className="group flex flex-col justify-between p-3 sm:p-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:border-accent hover:bg-surface transition-all text-left cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-accent truncate" style={{ color: "#D4A017" }}>
                          {preset.corridor}
                        </span>
                        <span className="text-[9px] sm:text-[10px] font-semibold text-muted-foreground whitespace-nowrap" style={{ color: "#64748b" }}>
                          {preset.count} Pts
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2" style={{ color: "#0f172a" }}>
                        {preset.title}
                      </h4>
                    </div>
                    <span className="mt-2.5 inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-primary group-hover:text-accent" style={{ color: "#0F2A4A" }}>
                      Load Comparison →
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => openSelectorForSlot(count)}
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-5 sm:px-6 py-2.5 sm:py-3 text-xs font-bold text-white shadow-xs hover:bg-accent-hover transition-all active:scale-98 cursor-pointer"
                  style={{ color: "#ffffff" }}
                >
                  <IconPlus className="h-4 w-4 text-white" />
                  <span>Browse &amp; Add Property</span>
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
