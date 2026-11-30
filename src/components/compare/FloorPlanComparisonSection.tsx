"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Property, FloorPlan } from "@/types/property";
import {
  IconBuilding,
  IconMaximize,
  IconSparkles,
  IconCheck,
  IconArrowRight,
  IconMapPin,
} from "@/components/Icons";

interface FloorPlanComparisonSectionProps {
  selectedProperties: Property[];
  onOpenLightbox: (property: Property, floorPlanIndex: number) => void;
}

export function FloorPlanComparisonSection({
  selectedProperties,
  onOpenLightbox,
}: FloorPlanComparisonSectionProps) {
  // BHK Filter: "all" | "2" | "3" | "4" | "5"
  const [bhkFilter, setBhkFilter] = useState<string>("all");

  // Track active floor plan index for each property slug
  const [activeIndices, setActiveIndices] = useState<Record<string, number>>({});

  // Highlight Differences toggle
  const [highlightDifferences, setHighlightDifferences] = useState(false);

  // Helper to extract numeric BHK count from config string
  const getBhkNum = (config: string): string => {
    const match = config.match(/(\d+)\s*bhk/i) || config.match(/(\d+)\s*b/i);
    return match ? match[1] : "";
  };

  // Filter floor plans for each property based on bhkFilter
  const propertyPlansMap = useMemo(() => {
    const map: Record<string, FloorPlan[]> = {};
    selectedProperties.forEach((prop) => {
      const allPlans = prop.floorPlans || [];
      if (bhkFilter === "all") {
        map[prop.slug] = allPlans;
      } else {
        const filtered = allPlans.filter((fp) => {
          const num = getBhkNum(fp.config);
          if (bhkFilter === "5") {
            return parseInt(num, 10) >= 5 || fp.config.toLowerCase().includes("5bhk");
          }
          return num === bhkFilter || fp.config.toLowerCase().startsWith(`${bhkFilter}bhk`);
        });
        map[prop.slug] = filtered.length > 0 ? filtered : allPlans;
      }
    });
    return map;
  }, [selectedProperties, bhkFilter]);

  // Handle active floor plan selection for a property
  const handleSelectPlan = (propertySlug: string, originalIndex: number) => {
    setActiveIndices((prev) => ({
      ...prev,
      [propertySlug]: originalIndex,
    }));
  };

  // Calculate highest carpet area and highest efficiency among the currently active floor plans for difference highlighting
  const { maxCarpetSlug, maxEfficiencySlug } = useMemo(() => {
    if (selectedProperties.length < 2) {
      return { maxCarpetSlug: null, maxEfficiencySlug: null };
    }

    let maxCarpet = 0;
    let maxCarpetId = "";
    let maxEff = 0;
    let maxEffId = "";

    selectedProperties.forEach((prop) => {
      const plans = prop.floorPlans || [];
      const currentIdx = activeIndices[prop.slug] ?? 0;
      const plan = plans[currentIdx] || plans[0];

      if (plan) {
        const carpet = plan.carpetAreaSqFt || plan.areaSqFt || 0;
        if (carpet > maxCarpet) {
          maxCarpet = carpet;
          maxCarpetId = prop.slug;
        }

        if (plan.carpetAreaSqFt && plan.areaSqFt && plan.areaSqFt > 0) {
          const eff = Math.round((plan.carpetAreaSqFt / plan.areaSqFt) * 100);
          if (eff > maxEff) {
            maxEff = eff;
            maxEffId = prop.slug;
          }
        }
      }
    });

    return {
      maxCarpetSlug: maxCarpet > 0 ? maxCarpetId : null,
      maxEfficiencySlug: maxEff > 0 ? maxEffId : null,
    };
  }, [selectedProperties, activeIndices]);

  if (selectedProperties.length === 0) return null;

  return (
    <section
      id="floorplans"
      className="scroll-mt-24 rounded-2xl sm:rounded-3xl border border-[var(--border)] bg-white p-4 sm:p-6 lg:p-8 shadow-sm transition-all"
    >
      {/* SECTION HEADER & CONTROLS */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-3 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-accent">
              <IconSparkles className="h-3 w-3 text-accent" />
              Architectural Analysis
            </span>
            <span className="text-xs text-muted-foreground font-semibold">
              • Side-by-Side Blueprints
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">
            Floor Plan &amp; Layout Comparison
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
            Compare room proportions, usable RERA carpet efficiency, balconies, and architectural blueprints side-by-side across your shortlisted developments.
          </p>
        </div>

        {/* Toolbar: BHK Filter Tabs & Diff Toggle */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
          {/* BHK Filter Buttons */}
          <div className="flex items-center bg-[var(--bg)] p-1 rounded-xl border border-[var(--border)] text-xs">
            {[
              { id: "all", label: "All BHKs" },
              { id: "2", label: "2 BHK" },
              { id: "3", label: "3 BHK" },
              { id: "4", label: "4 BHK" },
              { id: "5", label: "5 BHK+" },
            ].map((tab) => {
              const isActive = bhkFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBhkFilter(tab.id)}
                  className={`rounded-lg px-2.5 sm:px-3 py-1 font-bold text-xs transition-all cursor-pointer ${
                    isActive
                      ? "bg-primary text-white shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Highlight Differences Toggle */}
          <button
            type="button"
            onClick={() => setHighlightDifferences((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              highlightDifferences
                ? "border-accent bg-accent/15 text-accent shadow-2xs"
                : "border-[var(--border)] bg-[var(--bg)] text-muted-foreground hover:text-foreground"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                highlightDifferences ? "bg-accent" : "bg-muted-foreground/50"
              }`}
            />
            <span>Highlight Best Efficiency</span>
          </button>
        </div>
      </div>

      {/* MOBILE SCROLL PROMPT */}
      <div className="lg:hidden flex items-center justify-between text-xs text-muted-foreground pt-3 pb-1">
        <span>← Swipe horizontally to review all floor plan columns →</span>
        <span className="font-semibold text-primary">{selectedProperties.length} Properties</span>
      </div>

      {/* SIDE-BY-SIDE FLOOR PLAN COLUMNS */}
      <div
        className="mt-4 overflow-x-auto pb-4 -mx-4 sm:-mx-6 lg:mx-0 px-4 sm:px-6 lg:px-0"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        <div
          className="grid gap-4 sm:gap-6 min-w-[560px] sm:min-w-[760px] md:min-w-[880px]"
          style={{
            gridTemplateColumns: `repeat(${selectedProperties.length}, minmax(260px, 1fr))`,
          }}
        >
          {selectedProperties.map((property) => {
            const allPlans = property.floorPlans || [];
            const availableFilteredPlans = propertyPlansMap[property.slug] || allPlans;

            // Determine active plan
            let activeIndex = activeIndices[property.slug] ?? 0;
            if (activeIndex >= allPlans.length) {
              activeIndex = 0;
            }
            const activePlan = allPlans[activeIndex] || allPlans[0];

            // Check if active plan matches the current filter
            const hasMatchingFilter =
              bhkFilter === "all" ||
              allPlans.some((p) => {
                const num = getBhkNum(p.config);
                return bhkFilter === "5" ? parseInt(num, 10) >= 5 : num === bhkFilter;
              });

            const carpetEfficiency =
              activePlan?.carpetAreaSqFt && activePlan?.areaSqFt
                ? Math.round((activePlan.carpetAreaSqFt / activePlan.areaSqFt) * 100)
                : null;

            const isMaxCarpet = highlightDifferences && maxCarpetSlug === property.slug;
            const isMaxEfficiency = highlightDifferences && maxEfficiencySlug === property.slug;

            return (
              <div
                key={property.slug}
                className={`flex flex-col rounded-2xl border transition-all ${
                  isMaxEfficiency || isMaxCarpet
                    ? "border-accent/60 bg-accent/[0.02] shadow-sm ring-1 ring-accent/30"
                    : "border-[var(--border)] bg-surface shadow-2xs"
                } p-3.5 sm:p-5`}
              >
                {/* PROPERTY COLUMN HEADER */}
                <div className="pb-3 border-b border-[var(--border)]">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary truncate">
                      {property.builder?.name || "Verified Developer"}
                    </span>
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-bold text-primary">
                      {property.possession}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-extrabold text-foreground leading-snug line-clamp-1">
                    <Link
                      href={`/properties/${property.slug}`}
                      className="hover:text-primary transition-colors"
                    >
                      {property.name}
                    </Link>
                  </h3>

                  <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5 truncate">
                    <IconMapPin className="h-3 w-3 text-primary shrink-0" />
                    <span>{property.locality ? `${property.locality}, ` : ""}{property.city}</span>
                  </p>

                  {/* Highlights badge */}
                  {(isMaxEfficiency || isMaxCarpet) && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {isMaxEfficiency && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                          <IconCheck className="h-3 w-3 text-emerald-700" />
                          Top Carpet Efficiency ({carpetEfficiency}%)
                        </span>
                      )}
                      {isMaxCarpet && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-accent/20 text-accent px-2 py-0.5 text-[10px] font-bold">
                          Largest Usable Area
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* FLOOR PLAN SELECTOR CHIPS */}
                <div className="py-3 border-b border-[var(--border)]">
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="font-bold text-muted-foreground uppercase tracking-wider text-[10px]">
                      Select Layout ({availableFilteredPlans.length} variants)
                    </span>
                    {!hasMatchingFilter && (
                      <span className="text-[10px] text-amber-600 font-semibold">
                        Showing all layouts
                      </span>
                    )}
                  </div>

                  {allPlans.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1 no-scrollbar">
                      {allPlans.map((fp, origIdx) => {
                        const isSelected = origIdx === activeIndex;
                        const matchesFilter =
                          bhkFilter === "all" ||
                          (bhkFilter === "5"
                            ? parseInt(getBhkNum(fp.config), 10) >= 5
                            : getBhkNum(fp.config) === bhkFilter);

                        return (
                          <button
                            key={`${fp.config}-${fp.areaSqFt}-${origIdx}`}
                            type="button"
                            onClick={() => handleSelectPlan(property.slug, origIdx)}
                            className={`flex items-center justify-between gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer border ${
                              isSelected
                                ? "bg-primary text-white border-primary shadow-xs font-bold"
                                : matchesFilter
                                ? "bg-white text-foreground border-[var(--border)] hover:border-primary/50 hover:bg-primary/5"
                                : "bg-[var(--bg)]/60 text-muted-foreground border-transparent opacity-60"
                            }`}
                          >
                            <span className="truncate max-w-[110px]">{fp.config}</span>
                            {fp.areaSqFt && (
                              <span
                                className={`text-[10px] font-mono ${
                                  isSelected ? "text-slate-200" : "text-muted-foreground"
                                }`}
                              >
                                {fp.areaSqFt.toLocaleString("en-IN")} sq.ft
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-xs text-muted-foreground py-2">
                      Layout details available on request
                    </div>
                  )}
                </div>

                {/* ARCHITECTURAL FLOOR PLAN DRAWING CARD */}
                <div className="pt-3 flex-1 flex flex-col justify-between">
                  {activePlan?.image ? (
                    <div className="group relative">
                      <div
                        onClick={() => onOpenLightbox(property, activeIndex)}
                        className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-slate-50/80 cursor-zoom-in transition-all group-hover:border-primary/50 group-hover:shadow-md flex items-center justify-center p-2"
                      >
                        {/* Subtle grid pattern inside drawing viewport */}
                        <div
                          className="absolute inset-0 opacity-[0.03] pointer-events-none"
                          style={{
                            backgroundImage: `linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)`,
                            backgroundSize: "16px 16px",
                          }}
                        />

                        <Image
                          src={activePlan.image}
                          alt={`${property.name} ${activePlan.config} Floor Plan Drawing`}
                          fill
                          className="object-contain p-2 transition-transform duration-300 group-hover:scale-103"
                          sizes="(max-width: 640px) 280px, 340px"
                        />

                        {/* Top corner layout badge */}
                        <span className="absolute top-2 left-2 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                          {activePlan.config}
                        </span>

                        {/* Hover Zoom Overlay */}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-2xs rounded-xl">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-primary shadow-lg">
                            <IconMaximize className="h-3.5 w-3.5 text-primary" />
                            <span>Click to Zoom</span>
                          </span>
                        </div>
                      </div>

                      {/* Quick Action below Image */}
                      <div className="flex items-center justify-between mt-2 px-0.5">
                        <span className="text-[11px] font-bold text-primary truncate">
                          {activePlan.config}
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenLightbox(property, activeIndex)}
                          className="text-[11px] font-bold text-accent hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>View Full Layout</span>
                          <IconMaximize className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* EMPTY STATE FOR MISSING FLOOR PLAN IMAGE */
                    <div className="relative aspect-[4/3] w-full rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--bg)] flex flex-col items-center justify-center p-4 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-2">
                        <IconBuilding className="h-6 w-6" />
                      </div>
                      <span className="text-xs font-bold text-foreground">
                        Floor Plan Drawing on Request
                      </span>
                      <p className="text-[10px] text-muted-foreground mt-1 max-w-[180px]">
                        The architectural layout for {activePlan?.config || "this configuration"} is verified with UP-RERA.
                      </p>
                      <Link
                        href={`/properties/${property.slug}#enquire`}
                        className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-primary/10 hover:bg-primary px-3 py-1 text-[11px] font-bold text-primary hover:text-white transition-colors"
                      >
                        <span>Request Layout PDF</span>
                        <IconArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  )}

                  {/* FLOOR PLAN SPECIFICATIONS BREAKDOWN */}
                  <div className="mt-4 rounded-xl border border-[var(--border)] bg-white p-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between pb-1.5 border-b border-[var(--border)]/70">
                      <span className="text-muted-foreground text-[11px]">Configuration</span>
                      <span className="font-extrabold text-foreground">{activePlan?.config || "—"}</span>
                    </div>

                    <div className="flex items-center justify-between pb-1.5 border-b border-[var(--border)]/70">
                      <span className="text-muted-foreground text-[11px]">Super Built-Up Area</span>
                      <span className="font-bold text-foreground">
                        {activePlan?.areaSqFt ? `${activePlan.areaSqFt.toLocaleString("en-IN")} sq.ft` : "On Request"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pb-1.5 border-b border-[var(--border)]/70">
                      <span className="text-muted-foreground text-[11px]">RERA Carpet Area</span>
                      <span className="font-bold text-emerald-700">
                        {activePlan?.carpetAreaSqFt
                          ? `${activePlan.carpetAreaSqFt.toLocaleString("en-IN")} sq.ft`
                          : "As per RERA"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pb-1.5 border-b border-[var(--border)]/70">
                      <span className="text-muted-foreground text-[11px]">Balcony / Open Deck</span>
                      <span className="font-semibold text-muted-foreground">
                        {activePlan?.balconyAreaSqFt
                          ? `${activePlan.balconyAreaSqFt.toLocaleString("en-IN")} sq.ft`
                          : "Exclusive Balcony"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pb-1.5 border-b border-[var(--border)]/70">
                      <span className="text-muted-foreground text-[11px]">Carpet Efficiency</span>
                      {carpetEfficiency ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 text-[10px]">
                          {carpetEfficiency}% Usable
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-muted-foreground text-[11px]">Estimated Price</span>
                      <span className="font-extrabold text-primary text-xs sm:text-sm">
                        {activePlan?.priceLabel || property.priceRangeLabel}
                      </span>
                    </div>
                  </div>

                  {/* SITE TOUR / ENQUIRE CTA */}
                  <div className="mt-3.5 pt-1">
                    <Link
                      href={`/properties/${property.slug}#enquire`}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-primary hover:bg-primary-hover py-2 px-3 text-xs font-bold text-white shadow-2xs transition-all text-center"
                    >
                      <span>Book Layout Site Tour</span>
                      <IconArrowRight className="h-3.5 w-3.5 text-white" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
