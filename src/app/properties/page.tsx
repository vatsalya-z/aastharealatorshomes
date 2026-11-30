"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PropertyCard } from "@/components/PropertyCard";
import { CorridorLinks } from "@/components/seo/CorridorLinks";
import { Property } from "@/types/property";
import rawProperties from "@/data/all_properties.json";
import { PageHero } from "@/components/common/PageHero";
import {
  IconFilter,
  IconRotateCw,
  IconSearch,
  IconX,
} from "@/components/Icons";

const ALL_PROPERTIES = rawProperties as unknown as Property[];

const LOCATION_OPTIONS = [
  { value: "all", label: "All Locations", shortLabel: "All", count: 54 },
  { value: "Noida Expressway", label: "Noida Expressway", shortLabel: "Noida Exp.", count: 10 },
  { value: "Greater Noida East", label: "Greater Noida East", shortLabel: "Gr. Noida East", count: 10 },
  { value: "Greater Noida West", label: "Greater Noida West", shortLabel: "Gr. Noida West", count: 5 },
  { value: "Yamuna Expressway", label: "Yamuna Expressway", shortLabel: "Yamuna Exp.", count: 13 },
  { value: "Ghaziabad", label: "Ghaziabad", shortLabel: "Ghaziabad", count: 16 },
];

function matchesLocation(propCity: string, filterLocation: string): boolean {
  if (!filterLocation || filterLocation === "all") return true;
  if (!propCity) return false;

  const p = propCity.trim().toLowerCase();
  const f = filterLocation.trim().toLowerCase();

  // Direct match
  if (p === f) return true;

  // Hyphenated slug match
  const pSlug = p.replace(/[\s_]+/g, "-");
  const fSlug = f.replace(/[\s_]+/g, "-");
  if (pSlug === fSlug) return true;

  // Noida Expressway
  if (f === "noida" || fSlug === "noida" || fSlug === "noida-expressway" || f === "noida expressway") {
    return p.includes("noida expressway") || p === "noida";
  }

  // Greater Noida (all)
  if (f === "greater noida" || fSlug === "greater-noida") {
    return p.includes("greater noida");
  }

  // Greater Noida East
  if (f.includes("greater noida east") || fSlug.includes("greater-noida-east") || (f.includes("east") && !f.includes("west"))) {
    return p.includes("greater noida east");
  }

  // Greater Noida West
  if (f.includes("greater noida west") || fSlug.includes("greater-noida-west") || f.includes("west") || f.includes("extension")) {
    return p.includes("greater noida west");
  }

  // Yamuna Expressway
  if (f.includes("yamuna") || fSlug.includes("yamuna")) {
    return p.includes("yamuna");
  }

  // Ghaziabad
  if (f.includes("ghazi") || f.includes("ghazibad") || fSlug.includes("ghazi")) {
    return p.includes("ghazi") || p.includes("ghazibad");
  }

  return p.includes(f) || f.includes(p);
}

function PropertiesPageContent() {
  const searchParams = useSearchParams();

  // Filter States - Focused strictly on Search, Location, and Sort
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [city, setCity] = useState(
    searchParams.get("city") || searchParams.get("location") || "all"
  );
  const [sort, setSort] = useState(searchParams.get("sort") || "relevant");
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync state if searchParams change externally (e.g. back/forward navigation)
  useEffect(() => {
    const urlCity = searchParams.get("city") || searchParams.get("location") || "all";
    if (urlCity !== city) {
      setTimeout(() => {
        setCity(urlCity);
        setPage(1);
      }, 0);
    }
    const urlSearch = searchParams.get("search") || "";
    if (urlSearch !== search) {
      setTimeout(() => {
        setSearch(urlSearch);
        setPage(1);
      }, 0);
    }
  }, [searchParams, city, search]);

  // Handle Location changes cleanly, resetting page and updating browser URL
  const handleCityChange = (newCity: string) => {
    setCity(newCity);
    setPage(1);

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (newCity && newCity !== "all") {
        url.searchParams.set("city", newCity);
      } else {
        url.searchParams.delete("city");
      }
      url.searchParams.delete("location");
      // Clean up any legacy query params
      url.searchParams.delete("builder");
      url.searchParams.delete("bhk");
      url.searchParams.delete("possession");
      url.searchParams.delete("category");
      url.searchParams.delete("minPrice");
      url.searchParams.delete("maxPrice");

      window.history.replaceState(null, "", url.toString());
    }
  };

  // Filter Logic: Search + Location + Sort
  const filteredProperties = useMemo(() => {
    let list = [...ALL_PROPERTIES];

    // Search
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.builder?.name.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.locality?.toLowerCase().includes(q) ||
          p.configs.toLowerCase().includes(q)
      );
    }

    // Location
    if (city && city !== "all") {
      list = list.filter((p) => matchesLocation(p.city, city));
    }

    // Sorting
    if (sort === "price-asc") {
      list.sort((a, b) => (a.priceLakh || 0) - (b.priceLakh || 0));
    } else if (sort === "price-desc") {
      list.sort((b, b2) => (b2.priceLakh || 0) - (b.priceLakh || 0));
    }

    return list;
  }, [search, city, sort]);

  // Pagination (12 properties per page)
  const itemsPerPage = 12;
  const totalPages = Math.ceil(filteredProperties.length / itemsPerPage);
  const safePage = Math.min(page, Math.max(1, totalPages));
  const paginatedProperties = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return filteredProperties.slice(start, start + itemsPerPage);
  }, [filteredProperties, safePage]);

  const clearAllFilters = () => {
    setSearch("");
    setCity("all");
    setSort("relevant");
    setPage(1);

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.search = "";
      window.history.replaceState(null, "", url.pathname);
    }
  };

  const hasActiveFilters = Boolean(search.trim() || (city && city !== "all") || sort !== "relevant");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar />

      <main className="flex-1 pb-16 lg:pb-24">
        {/* Header Banner - Split Layout Hero Section */}
        <PageHero
          id="properties-hero"
          breadcrumbs={[{ name: "Properties", url: "/properties" }]}
          eyebrow="SMART PROPERTY DISCOVERY"
          titlePrefix="Find Your"
          titleHighlight="Perfect Property"
          animatedWords={[
            "Compare Properties",
            "Explore Premium Homes",
            "Find Better Investments",
            "Choose Your Dream Home",
          ]}
          description="Discover, explore and compare properties in one place. Evaluate locations, pricing, configurations and amenities to make a more confident property decision."
          primaryCta={{
            label: "Explore Properties",
            href: "#properties-list",
          }}
          secondaryCta={{
            label: "Compare Properties",
            href: "/compare",
          }}
          supportingLine="Discover More. Compare Better. Decide Confidently."
          imageSrc="/images/properties-hero-showcase.jpg"
          imageAlt="Aastha Realators Homes Contemporary Luxury Residential Development Architecture in Delhi NCR"
          imagePriority={true}
        >
          {/* Quick Search Bar */}
          <div className="max-w-xl">
            <div className="relative flex items-center rounded-full bg-surface border border-border shadow-xs focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15 transition-all">
              <IconSearch className="absolute left-4.5 h-4.5 w-4.5 text-muted pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by project name, builder, or corridor..."
                className="w-full rounded-full bg-transparent py-3 pl-11 pr-10 text-xs sm:text-sm text-text placeholder:text-muted focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-4 text-muted hover:text-text"
                >
                  <IconX className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </PageHero>

        {/* Filter Toolbar & Results Section */}
        <div id="properties-list" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6 sm:mt-10">
        

          {/* Active Filter Chips */}
          {hasActiveFilters && (
            <div className="scroll-chips py-1 mb-3">
              {city !== "all" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300 text-slate-900 px-3.5 py-1 text-xs font-bold shrink-0 shadow-xs">
                  <span>Location: {city}</span>
                  <button
                    type="button"
                    onClick={() => handleCityChange("all")}
                    aria-label="Remove location filter"
                    className="ml-1 text-slate-500 hover:text-slate-900 font-extrabold cursor-pointer"
                  >
                    ✕
                  </button>
                </span>
              )}
            </div>
          )}

          {/* Quick Location Pills Bar (Mobile & Desktop) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none mb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
            {LOCATION_OPTIONS.map((loc) => {
              const isActive =
                city === loc.value ||
                (loc.value !== "all" && matchesLocation(loc.value, city));
              return (
                <button
                  key={loc.value}
                  type="button"
                  onClick={() => handleCityChange(loc.value)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all shrink-0 cursor-pointer border ${
                    isActive
                      ? "bg-primary text-white border-primary shadow-xs"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <span>{loc.shortLabel}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                      isActive ? "bg-accent text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {loc.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Top Bar: Count, Sort, Mobile Filter Button */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-slate-900">
                Showing <span className="text-primary font-extrabold">{filteredProperties.length}</span> Properties
              </span>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary hover:bg-primary hover:text-white transition-colors cursor-pointer"
                >
                  <IconRotateCw className="h-3 w-3" />
                  Clear Filters
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
              {/* Mobile Filter Bottom Sheet Trigger */}
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex lg:hidden items-center gap-1.5 rounded-full border border-primary bg-primary px-4 py-2 text-xs font-bold text-white shadow-xs active:scale-95 hover:bg-primary-hover cursor-pointer"
              >
                <IconFilter className="h-3.5 w-3.5 text-accent" />
                <span>Filters</span>
                {hasActiveFilters && (
                  <span className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[9px] font-black text-white">
                    •
                  </span>
                )}
              </button>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="text-xs font-bold text-slate-700 whitespace-nowrap">
                  Sort By:
                </label>
                <select
                  id="sort-select"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-900 focus:border-accent focus:outline-none cursor-pointer shadow-xs"
                >
                  <option value="relevant" className="bg-white text-slate-900 font-medium">Most Relevant</option>
                  <option value="price-asc" className="bg-white text-slate-900 font-medium">Price: Low to High</option>
                  <option value="price-desc" className="bg-white text-slate-900 font-medium">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-4">
            {/* Desktop Filters Sidebar (hidden on mobile, replaced by bottom sheet) */}
            <aside className="hidden lg:block col-span-1">
              <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                    Filters
                  </h3>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="text-xs font-bold text-primary hover:underline cursor-pointer"
                    >
                      Reset All
                    </button>
                  )}
                </div>

                {/* Location Wise */}
                <div className="space-y-3">
                  <label htmlFor="filter-city" className="block text-xs font-bold text-slate-900">
                    Location Wise
                  </label>
                  <select
                    id="filter-city"
                    value={city}
                    onChange={(e) => handleCityChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-medium text-slate-900 focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none cursor-pointer shadow-xs"
                  >
                    {LOCATION_OPTIONS.map((loc) => (
                      <option key={loc.value} value={loc.value} className="bg-white text-slate-900 py-1">
                        {loc.label} ({loc.count})
                      </option>
                    ))}
                  </select>

                  {/* Quick Click List in Sidebar */}
                  <div className="space-y-1.5 pt-2">
                    {LOCATION_OPTIONS.map((loc) => {
                      const isActive =
                        city === loc.value ||
                        (loc.value !== "all" && matchesLocation(loc.value, city));
                      return (
                        <button
                          key={loc.value}
                          type="button"
                          onClick={() => handleCityChange(loc.value)}
                          className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-all cursor-pointer text-left ${
                            isActive
                              ? "bg-primary text-white shadow-2xs font-bold"
                              : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                          }`}
                        >
                          <span className="truncate">{loc.label}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ml-2 ${
                              isActive ? "bg-accent text-white" : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {loc.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </aside>

            {/* Properties Grid */}
            <div className="col-span-1 lg:col-span-3">
              {paginatedProperties.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <IconSearch className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-foreground">No Properties Found</h3>
                  <p className="mt-1.5 text-sm text-muted max-w-md mx-auto">
                    We could not find any properties matching your current search and filter criteria. Try adjusting or clearing your filters.
                  </p>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="mt-6 inline-flex rounded-full bg-primary hover:bg-primary-hover px-6 py-2.5 text-xs font-bold text-white shadow-xs"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="card-grid !grid !grid-cols-2 lg:!grid-cols-3 !gap-2.5 sm:!gap-4 md:!gap-6 w-full">
                    {paginatedProperties.map((property, idx) => (
                      <PropertyCard
                        key={property.id}
                        property={property}
                        priority={idx < 6}
                      />
                    ))}
                  </div>

                  {/* Mobile "Load More" Button */}
                  {page < totalPages && (
                    <div className="mt-8 sm:hidden">
                      <button
                        type="button"
                        onClick={() => setPage((p) => p + 1)}
                        className="card-btn w-full min-h-[48px] text-sm"
                      >
                        <span>Load More Properties ({filteredProperties.length - page * itemsPerPage} Remaining)</span>
                      </button>
                    </div>
                  )}

                  {/* Desktop Pagination Controls */}
                  {totalPages > 1 && (
                    <div className="mt-12 hidden sm:flex items-center justify-center gap-2 border-t border-border pt-8">
                      <button
                        type="button"
                        disabled={page === 1}
                        onClick={() => {
                          setPage((p) => Math.max(1, p - 1));
                          window.scrollTo({ top: 320, behavior: "smooth" });
                        }}
                        className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-primary disabled:opacity-40 hover:bg-bg"
                      >
                        Previous
                      </button>

                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
                        <button
                          key={pNum}
                          type="button"
                          onClick={() => {
                            setPage(pNum);
                            window.scrollTo({ top: 320, behavior: "smooth" });
                          }}
                          className={`h-9 w-9 rounded-full text-xs font-bold transition-colors ${
                            page === pNum
                              ? "bg-primary text-white shadow-xs"
                              : "border border-border bg-surface text-foreground hover:bg-bg"
                          }`}
                        >
                          {pNum}
                        </button>
                      ))}

                      <button
                        type="button"
                        disabled={page === totalPages}
                        onClick={() => {
                          setPage((p) => Math.min(totalPages, p + 1));
                          window.scrollTo({ top: 320, behavior: "smooth" });
                        }}
                        className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-primary disabled:opacity-40 hover:bg-bg"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Cross-Corridor Silo Navigation */}
          <CorridorLinks currentCorridor={city !== "all" ? city : undefined} />
        </div>
      </main>

      {/* Mobile Bottom Sheet for Filters */}
      {mobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter Properties"
          className="fixed inset-0 z-60 flex items-end lg:hidden"
        >
          <div
            className="bottom-sheet-backdrop"
            onClick={() => setMobileFilterOpen(false)}
            aria-hidden="true"
          />

          <div className="bottom-sheet p-5 text-text overflow-y-auto max-h-[85dvh]">
            <div className="bottom-sheet-handle" />

            <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
              <div>
                <h3 className="text-base font-extrabold text-primary">
                  Filter Properties
                </h3>
                <p className="text-xs text-muted">
                  Showing {filteredProperties.length} matching developments
                </p>
              </div>

              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-bg text-muted hover:text-text"
                aria-label="Close filters"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {/* Location Wise */}
              <div>
                <label htmlFor="m-filter-city" className="block text-xs font-bold text-slate-900 mb-2">
                  Location Wise
                </label>
                <select
                  id="m-filter-city"
                  value={city}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-accent focus:outline-none cursor-pointer shadow-xs"
                >
                  {LOCATION_OPTIONS.map((loc) => (
                    <option key={loc.value} value={loc.value} className="bg-white text-slate-900 py-1">
                      {loc.label} ({loc.count})
                    </option>
                  ))}
                </select>

                {/* Quick Tap Pills in Bottom Sheet */}
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {LOCATION_OPTIONS.map((loc) => {
                    const isActive =
                      city === loc.value ||
                      (loc.value !== "all" && matchesLocation(loc.value, city));
                    return (
                      <button
                        key={loc.value}
                        type="button"
                        onClick={() => handleCityChange(loc.value)}
                        className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all border cursor-pointer ${
                          isActive
                            ? "bg-primary text-white border-primary shadow-xs"
                            : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                        }`}
                      >
                        {loc.shortLabel} ({loc.count})
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Sheet Actions */}
            <div className="mt-6 pt-3 border-t border-border flex items-center gap-2.5">
              <button
                type="button"
                onClick={clearAllFilters}
                className="flex-1 py-3 text-xs font-bold text-white border border-primary rounded-xl bg-primary hover:bg-primary-hover active:scale-97"
              >
                Reset All
              </button>

              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="flex-2 py-3 text-xs font-bold bg-primary text-white border border-accent rounded-xl shadow-xs active:scale-97 hover:bg-primary-hover"
              >
                Apply ({filteredProperties.length} Properties)
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg flex items-center justify-center">Loading properties...</div>}>
      <PropertiesPageContent />
    </Suspense>
  );
}
