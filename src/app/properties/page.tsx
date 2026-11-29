"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PropertyCard } from "@/components/PropertyCard";
import { PropertyEnquiryModal } from "@/components/PropertyEnquiryModal";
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

function PropertiesPageContent() {
  const searchParams = useSearchParams();

  // Filter States
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [city, setCity] = useState(searchParams.get("city") || "all");
  const [builder, setBuilder] = useState(searchParams.get("builder") || "all");
  const [bhk, setBhk] = useState(searchParams.get("bhk") || "all");
  const [possession, setPossession] = useState(searchParams.get("possession") || "all");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [sort, setSort] = useState(searchParams.get("sort") || "relevant");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Enquiry Modal State
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);

  // Distinct Filter Values from Property Data
  const filterOptions = useMemo(() => {
    const cities = Array.from(new Set(ALL_PROPERTIES.map((p) => p.city).filter(Boolean))).sort();
    const builders = Array.from(new Set(ALL_PROPERTIES.map((p) => p.builder?.name).filter(Boolean))).sort();
    const possessions = Array.from(new Set(ALL_PROPERTIES.map((p) => p.possession).filter(Boolean))).sort();
    const categories = Array.from(new Set(ALL_PROPERTIES.map((p) => p.category).filter(Boolean))).sort();
    return { cities, builders, possessions, categories };
  }, []);

  // Filter Logic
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

    // City
    if (city !== "all") {
      list = list.filter((p) => p.city.toLowerCase() === city.toLowerCase());
    }

    // Builder
    if (builder !== "all") {
      list = list.filter((p) => p.builder?.name.toLowerCase() === builder.toLowerCase());
    }

    // BHK
    if (bhk !== "all") {
      list = list.filter((p) => p.configs.toLowerCase().includes(bhk.toLowerCase()));
    }

    // Possession
    if (possession !== "all") {
      list = list.filter((p) => p.possession.toLowerCase() === possession.toLowerCase());
    }

    // Category
    if (category !== "all") {
      list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }

    // Budget Min/Max
    if (minPrice) {
      const min = parseFloat(minPrice) * 100; // if entered in Cr, multiply to Lakhs approx or handle
      list = list.filter((p) => (p.priceLakh || 0) >= min);
    }
    if (maxPrice) {
      const max = parseFloat(maxPrice) * 100;
      list = list.filter((p) => (p.priceLakh || 0) <= max);
    }

    // Sorting
    if (sort === "price-asc") {
      list.sort((a, b) => (a.priceLakh || 0) - (b.priceLakh || 0));
    } else if (sort === "price-desc") {
      list.sort((a, b) => (b.priceLakh || 0) - (a.priceLakh || 0));
    }

    return list;
  }, [search, city, builder, bhk, possession, category, minPrice, maxPrice, sort]);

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
    setBuilder("all");
    setBhk("all");
    setPossession("all");
    setCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setSort("relevant");
    setPage(1);
  };

  const hasActiveFilters =
    search ||
    city !== "all" ||
    builder !== "all" ||
    bhk !== "all" ||
    possession !== "all" ||
    category !== "all" ||
    minPrice ||
    maxPrice ||
    sort !== "relevant";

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
                  <span>Corridor: {city}</span>
                  <button type="button" onClick={() => setCity("all")} aria-label="Remove corridor filter" className="ml-1 text-slate-500 hover:text-slate-900 font-extrabold cursor-pointer">✕</button>
                </span>
              )}
              {bhk !== "all" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300 text-slate-900 px-3.5 py-1 text-xs font-bold shrink-0 shadow-xs">
                  <span>Config: {bhk}</span>
                  <button type="button" onClick={() => setBhk("all")} aria-label="Remove configuration filter" className="ml-1 text-slate-500 hover:text-slate-900 font-extrabold cursor-pointer">✕</button>
                </span>
              )}
              {possession !== "all" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300 text-slate-900 px-3.5 py-1 text-xs font-bold shrink-0 shadow-xs">
                  <span>Status: {possession}</span>
                  <button type="button" onClick={() => setPossession("all")} aria-label="Remove possession filter" className="ml-1 text-slate-500 hover:text-slate-900 font-extrabold cursor-pointer">✕</button>
                </span>
              )}
              {category !== "all" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300 text-slate-900 px-3.5 py-1 text-xs font-bold shrink-0 shadow-xs">
                  <span>Segment: {category}</span>
                  <button type="button" onClick={() => setCategory("all")} aria-label="Remove segment filter" className="ml-1 text-slate-500 hover:text-slate-900 font-extrabold cursor-pointer">✕</button>
                </span>
              )}
            </div>
          )}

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

                {/* City / Corridor */}
                <div>
                  <label htmlFor="filter-city" className="block text-xs font-bold text-slate-900 mb-2">
                    Corridor / City
                  </label>
                  <select
                    id="filter-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-medium text-slate-900 focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none cursor-pointer shadow-xs"
                  >
                    <option value="all" className="bg-white text-slate-900 py-1">All Corridors ({filterOptions.cities.length})</option>
                    {filterOptions.cities.map((c) => (
                      <option key={c} value={c} className="bg-white text-slate-900 py-1">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Builder */}
                <div>
                  <label htmlFor="filter-builder" className="block text-xs font-bold text-slate-900 mb-2">
                    Builder / Developer
                  </label>
                  <select
                    id="filter-builder"
                    value={builder}
                    onChange={(e) => setBuilder(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-medium text-slate-900 focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none cursor-pointer shadow-xs"
                  >
                    <option value="all" className="bg-white text-slate-900 py-1">All Developers ({filterOptions.builders.length})</option>
                    {filterOptions.builders.map((b) => (
                      <option key={b} value={b} className="bg-white text-slate-900 py-1">
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Configuration / BHK */}
                <div>
                  <label className="block text-xs font-bold text-slate-900 mb-2">
                    Configuration
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {["all", "2 BHK", "3 BHK", "4 BHK", "5 BHK"].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBhk(b)}
                        className={`rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
                          bhk === b
                            ? "bg-primary !text-white shadow-xs"
                            : "border border-slate-300 bg-white !text-black hover:border-primary hover:bg-slate-50"
                        }`}
                      >
                        {b === "all" ? "All" : b}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Possession Status */}
                <div>
                  <label htmlFor="filter-possession" className="block text-xs font-bold text-slate-900 mb-2">
                    Construction Status
                  </label>
                  <select
                    id="filter-possession"
                    value={possession}
                    onChange={(e) => setPossession(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-medium text-slate-900 focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none cursor-pointer shadow-xs"
                  >
                    <option value="all" className="bg-white text-slate-900 py-1">All Statuses</option>
                    {filterOptions.possessions.map((p) => (
                      <option key={p} value={p} className="bg-white text-slate-900 py-1">
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Category */}
                <div>
                  <label htmlFor="filter-category" className="block text-xs font-bold text-slate-900 mb-2">
                    Property Segment
                  </label>
                  <select
                    id="filter-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-medium text-slate-900 focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none cursor-pointer shadow-xs"
                  >
                    <option value="all" className="bg-white text-slate-900 py-1">All Categories</option>
                    {filterOptions.categories.map((cat) => (
                      <option key={cat} value={cat} className="bg-white text-slate-900 py-1">
                        {cat}
                      </option>
                    ))}
                  </select>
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
                  <div className="card-grid card-grid-reveal !grid !grid-cols-2 lg:!grid-cols-3 !gap-2.5 sm:!gap-4 md:!gap-6 w-full">
                    {paginatedProperties.map((property, idx) => (
                      <PropertyCard
                        key={property.id}
                        property={property}
                        priority={idx < 6}
                        onEnquire={(p) => {
                          setSelectedProperty(p);
                          setIsEnquiryOpen(true);
                        }}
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
              {/* City / Corridor */}
              <div>
                <label htmlFor="m-filter-city" className="block text-xs font-bold text-slate-900 mb-1.5">
                  Corridor / City
                </label>
                <select
                  id="m-filter-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-accent focus:outline-none cursor-pointer shadow-xs"
                >
                  <option value="all" className="bg-white text-slate-900 py-1">All Corridors ({filterOptions.cities.length})</option>
                  {filterOptions.cities.map((c) => (
                    <option key={c} value={c} className="bg-white text-slate-900 py-1">
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Configuration / BHK */}
              <div>
                <label className="block text-xs font-bold text-slate-900 mb-1.5">
                  Configuration
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {["all", "2 BHK", "3 BHK", "4 BHK", "5 BHK"].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBhk(b)}
                      className={`rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
                        bhk === b
                          ? "bg-primary !text-white shadow-xs"
                          : "border border-slate-300 bg-white !text-black hover:border-primary hover:bg-slate-50"
                      }`}
                    >
                      {b === "all" ? "All" : b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Construction Status */}
              <div>
                <label htmlFor="m-filter-possession" className="block text-xs font-bold text-slate-900 mb-1.5">
                  Construction Status
                </label>
                <select
                  id="m-filter-possession"
                  value={possession}
                  onChange={(e) => setPossession(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-accent focus:outline-none cursor-pointer shadow-xs"
                >
                  <option value="all" className="bg-white text-slate-900 py-1">All Statuses</option>
                  {filterOptions.possessions.map((p) => (
                    <option key={p} value={p} className="bg-white text-slate-900 py-1">
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              {/* Property Segment */}
              <div>
                <label htmlFor="m-filter-category" className="block text-xs font-bold text-slate-900 mb-1.5">
                  Property Segment
                </label>
                <select
                  id="m-filter-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-accent focus:outline-none cursor-pointer shadow-xs"
                >
                  <option value="all" className="bg-white text-slate-900 py-1">All Segments</option>
                  {filterOptions.categories.map((cat) => (
                    <option key={cat} value={cat} className="bg-white text-slate-900 py-1">
                      {cat}
                    </option>
                  ))}
                </select>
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

      {/* Property Enquiry Modal */}
      <PropertyEnquiryModal
        property={selectedProperty}
        isOpen={isEnquiryOpen}
        onClose={() => {
          setIsEnquiryOpen(false);
          setSelectedProperty(null);
        }}
      />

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
