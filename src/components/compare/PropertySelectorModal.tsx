"use client";

import React, { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { Property } from "@/types/property";
import {
  IconSearch,
  IconX,
  IconCheck,
  IconFilter,
} from "@/components/Icons";

interface PropertySelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProperty: (property: Property) => void;
  allProperties: Property[];
  alreadySelectedSlugs: string[];
  currentPropertySlug?: string | null;
  slotIndex?: number | null;
}

const CORRIDORS = [
  "All Corridors",
  "Noida Expressway",
  "Greater Noida West",
  "Greater Noida East",
  "Yamuna Expressway",
  "Ghaziabad",
];

export function PropertySelectorModal({
  isOpen,
  onClose,
  onSelectProperty,
  allProperties,
  alreadySelectedSlugs,
  currentPropertySlug,
  slotIndex,
}: PropertySelectorModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCorridor, setSelectedCorridor] = useState("All Corridors");
  const [priceFilter, setPriceFilter] = useState<"all" | "under150" | "150to300" | "above300">("all");

  const handleClose = React.useCallback(() => {
    setSearchTerm("");
    onClose();
  }, [onClose]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  // Prevent background body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const filteredProperties = useMemo(() => {
    return allProperties.filter((property) => {
      // Search text filter
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesName = property.name.toLowerCase().includes(query);
        const matchesBuilder = property.builder?.name.toLowerCase().includes(query);
        const matchesLocality = property.locality?.toLowerCase().includes(query);
        const matchesCity = property.city?.toLowerCase().includes(query);
        const matchesConfigs = property.configs?.toLowerCase().includes(query);
        if (!matchesName && !matchesBuilder && !matchesLocality && !matchesCity && !matchesConfigs) {
          return false;
        }
      }

      // Corridor filter
      if (selectedCorridor !== "All Corridors") {
        if (selectedCorridor === "Ghaziabad") {
          if (!property.city?.includes("Ghazi")) return false;
        } else if (property.city !== selectedCorridor) {
          return false;
        }
      }

      // Price filter
      if (priceFilter !== "all" && property.priceLakh) {
        if (priceFilter === "under150" && property.priceLakh > 150) return false;
        if (priceFilter === "150to300" && (property.priceLakh < 150 || property.priceLakh > 300)) return false;
        if (priceFilter === "above300" && property.priceLakh < 300) return false;
      }

      return true;
    });
  }, [allProperties, searchTerm, selectedCorridor, priceFilter]);

  if (!isOpen) return null;

  const slotTitle = slotIndex !== null && slotIndex !== undefined ? `Slot ${slotIndex + 1}` : "Comparison";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="selector-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 bg-primary/65 backdrop-blur-sm animate-fadeIn"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[88dvh] bg-surface rounded-t-3xl sm:rounded-3xl shadow-xl flex flex-col overflow-hidden border border-border animate-sheetSlideUp sm:animate-none pb-[env(safe-area-inset-bottom,0px)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Drag Handle */}
        <div className="bottom-sheet-handle block sm:hidden" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-border bg-bg px-4 py-3.5 sm:px-8 sm:py-5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-0.5 text-xs font-bold text-primary mb-1">
              <span>✦ Choose for {slotTitle}</span>
            </div>
            <h2 id="selector-modal-title" className="text-xl sm:text-2xl font-extrabold text-text">
              Select Property to Compare
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-0.5">
              Choose from 54+ verified UP-RERA projects across Delhi NCR corridors.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-muted hover:bg-border hover:text-text transition-colors border border-border"
            aria-label="Close modal"
          >
            <IconX className="h-5 w-5" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="border-b border-border p-4 sm:p-6 bg-surface space-y-4">
          {/* Search Input */}
          <div className="relative">
            <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by project name, builder (Godrej, CRC, Eldeco), or locality..."
              className="w-full pl-11 pr-10 py-3 rounded-2xl border border-border bg-bg text-sm text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-all"
              autoFocus
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-text"
              >
                <IconX className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Corridor Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
            <span className="flex items-center gap-1 font-semibold text-muted shrink-0 mr-1">
              <IconFilter className="h-3.5 w-3.5" />
              Corridor:
            </span>
            {CORRIDORS.map((corridor) => {
              const isSelected = selectedCorridor === corridor;
              return (
                <button
                  key={corridor}
                  type="button"
                  onClick={() => setSelectedCorridor(corridor)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 font-medium transition-all cursor-pointer border ${
                    isSelected
                      ? "bg-primary !text-white border-primary shadow-xs font-semibold"
                      : "bg-slate-100 !text-slate-800 border-slate-300 hover:bg-slate-200"
                  }`}
                >
                  <span className={isSelected ? "!text-white" : "!text-slate-800"}>{corridor}</span>
                </button>
              );
            })}
          </div>

          {/* Budget Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
            <span className="font-semibold text-muted shrink-0 mr-1">Budget:</span>
            {[
              { id: "all", label: "All Budgets" },
              { id: "under150", label: "Under ₹1.5 Cr" },
              { id: "150to300", label: "₹1.5 Cr – ₹3.0 Cr" },
              { id: "above300", label: "Above ₹3.0 Cr" },
            ].map((budget) => {
              const isSelected = priceFilter === budget.id;
              return (
                <button
                  key={budget.id}
                  type="button"
                  onClick={() => setPriceFilter(budget.id as typeof priceFilter)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium transition-all cursor-pointer border ${
                    isSelected
                      ? "bg-primary !text-white border-primary font-semibold"
                      : "bg-slate-100 !text-slate-800 border-slate-300 hover:bg-slate-200"
                  }`}
                >
                  <span className={isSelected ? "!text-white" : "!text-slate-800"}>{budget.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Property Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-bg">
          {filteredProperties.length === 0 ? (
            <div className="py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-3">
                <IconSearch className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-text">No properties found</h3>
              <p className="text-xs text-muted mt-1 max-w-sm mx-auto">
                Try loosening your search keywords or switching corridor/budget filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCorridor("All Corridors");
                  setPriceFilter("all");
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover shadow-xs"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3.5 min-[480px]:gap-4 md:gap-5">
              {filteredProperties.map((property) => {
                const isSelectedInSlot = property.slug === currentPropertySlug;
                const isAlreadySelected =
                  !isSelectedInSlot && alreadySelectedSlugs.includes(property.slug);

                return (
                  <div
                    key={property.slug}
                    className={`card group ${isSelectedInSlot ? "card-selected" : ""}`}
                    aria-selected={isSelectedInSlot}
                  >
                    {/* Thumbnail Image */}
                    <div className="card-image-wrapper">
                      <Image
                        src={property.image || "/images/properties/default-prop.jpg"}
                        alt={property.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="card-image"
                      />
                      <div aria-hidden="true" className="card-image-overlay" />
                      <span className="card-badge">
                        {property.city}
                      </span>
                      {isSelectedInSlot && (
                        <div className="card-check-badge">
                          <IconCheck className="h-3.5 w-3.5" />
                        </div>
                      )}
                    </div>

                    {/* Card Body */}
                    <div className="card-body p-4">
                      <h4 className="card-title text-base line-clamp-1">
                        {property.name}
                      </h4>

                      <p className="card-meta line-clamp-1">
                        {property.builder?.name ? `${property.builder.name} • ` : ""}{property.locality ? `${property.locality}, ` : ""}{property.city}
                      </p>

                      <div className="card-details my-2 py-2">
                        <div className="card-price text-base">
                          {property.priceRangeLabel || `₹${property.priceLakh || 1.5} Cr`}
                        </div>
                        <div className="card-info text-xs">
                          {property.configs || "3-4 BHK"} · {property.possession || "Ready to Move"}
                        </div>
                      </div>

                      <div className="mt-auto pt-3 flex justify-center w-full">
                        {isSelectedInSlot ? (
                          <span className="inline-flex items-center justify-center rounded-lg bg-primary/10 px-4 py-2 text-xs font-bold text-primary w-full">
                            Current Slot Selection
                          </span>
                        ) : isAlreadySelected ? (
                          <span className="inline-flex items-center justify-center rounded-lg bg-bg px-4 py-2 text-xs font-semibold text-muted w-full">
                            Already In Comparison
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectProperty(property);
                              onClose();
                            }}
                            className="card-btn w-full py-2 text-xs text-white"
                          >
                            <span>Select Property</span>
                            <IconCheck className="h-3.5 w-3.5 text-white" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="border-t border-border bg-surface px-6 py-3.5 flex items-center justify-between text-xs text-muted">
          <span>
            Showing <strong className="text-text">{filteredProperties.length}</strong> of {allProperties.length} NCR projects
          </span>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full border border-border bg-surface px-4 py-1.5 font-semibold text-text hover:bg-bg"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
