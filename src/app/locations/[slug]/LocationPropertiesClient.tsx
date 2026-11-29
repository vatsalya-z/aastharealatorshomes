"use client";

import { useState } from "react";
import { Property } from "@/types/property";
import { PropertyCard } from "@/components/PropertyCard";
import { PropertyEnquiryModal } from "@/components/PropertyEnquiryModal";
import { FiFilter, FiPhone } from "react-icons/fi";
import { RiBuilding4Line } from "react-icons/ri";

interface LocationPropertiesClientProps {
  properties: Property[];
  locationName: string;
}

export function LocationPropertiesClient({
  properties,
  locationName,
}: LocationPropertiesClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedBhk, setSelectedBhk] = useState<string>("all");
  const [selectedPropertyForEnquiry, setSelectedPropertyForEnquiry] = useState<Property | null>(null);

  // Extract distinct categories and bhks
  const categories = Array.from(new Set(properties.map((p) => p.category).filter(Boolean)));
  const bhkSet = new Set<string>();
  properties.forEach((p) => {
    if (p.configs) {
      if (p.configs.includes("2")) bhkSet.add("2 BHK");
      if (p.configs.includes("3")) bhkSet.add("3 BHK");
      if (p.configs.includes("4")) bhkSet.add("4 BHK");
      if (p.configs.includes("5")) bhkSet.add("5 BHK");
    }
  });
  const bhkList = Array.from(bhkSet).sort();

  // Filter properties
  const filtered = properties.filter((p) => {
    if (selectedCategory !== "all" && p.category.toLowerCase() !== selectedCategory.toLowerCase()) {
      return false;
    }
    if (selectedBhk !== "all" && (!p.configs || !p.configs.includes(selectedBhk.replace(" BHK", "")))) {
      return false;
    }
    return true;
  });

  return (
    <div>
      {/* Filter Tabs Bar */}
      <div className="flex flex-col sm:flex-row items-center sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 text-center sm:text-left">
        <div className="flex items-center justify-center sm:justify-start gap-2">
          <FiFilter className="w-4 h-4 text-accent" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Showing {filtered.length} of {properties.length} Properties in {locationName}
          </span>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 w-full sm:w-auto">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`text-xs px-3 py-1.5 rounded-full font-semibold transition-all cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-primary text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs px-3 py-1.5 rounded-full font-semibold transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-primary text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* BHK Filter */}
          {bhkList.length > 0 && (
            <select
              value={selectedBhk}
              onChange={(e) => setSelectedBhk(e.target.value)}
              className="text-xs py-1.5 px-3 rounded-full border border-slate-300 bg-white text-slate-700 font-medium cursor-pointer focus:outline-hidden focus:border-accent"
              aria-label="Filter by BHK configuration"
            >
              <option value="all">All Configurations</option>
              {bhkList.map((bhk) => (
                <option key={bhk} value={bhk}>
                  {bhk}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Property Cards Grid */}
      {filtered.length > 0 ? (
        <div className="card-grid !grid !grid-cols-2 lg:!grid-cols-3 !gap-2.5 sm:!gap-4 md:!gap-6 w-full mt-8">
          {filtered.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              onEnquire={(p) => setSelectedPropertyForEnquiry(p)}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="mt-8 text-center py-16 px-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50">
          <RiBuilding4Line className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800">
            No properties found matching your filter criteria
          </h3>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            Try adjusting your category or BHK configuration filter, or speak directly with our {locationName} advisory desk.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedBhk("all");
              }}
              className="px-5 py-2 rounded-full text-xs font-bold bg-primary text-white hover:bg-primary-hover cursor-pointer"
            >
              Reset Filters
            </button>
            <a
              href="#enquiry-section"
              className="px-5 py-2 rounded-full text-xs font-bold border border-primary text-primary hover:bg-primary/5"
            >
              Enquire for Upcoming Inventory
            </a>
          </div>
        </div>
      )}

      {/* Modal for Site Visit / Enquiry */}
      {selectedPropertyForEnquiry && (
        <PropertyEnquiryModal
          property={selectedPropertyForEnquiry}
          isOpen={true}
          onClose={() => setSelectedPropertyForEnquiry(null)}
        />
      )}
    </div>
  );
}
