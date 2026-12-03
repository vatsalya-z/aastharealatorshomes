"use client";

import Image from "next/image";
import Link from "next/link";
import { Property } from "@/types/property";
import { useCompare } from "@/context/CompareContext";
import {
  IconArrowRight,
  IconCheck,
  IconCompare,
} from "@/components/Icons";
import { recordEvent } from "@/lib/tracking";

interface PropertyCardProps {
  property: Property;
  onEnquire?: (property: Property) => void;
  priority?: boolean;
}

export function PropertyCard({ property, priority = false }: PropertyCardProps) {
  const { isInCompare, toggleCompare } = useCompare();
  const inCompare = isInCompare(property.slug);

  return (
    <article
      className={`card group is-visible is-revealed cursor-pointer ${inCompare ? "card-selected ring-2 ring-accent" : ""}`}
    >
      <Link
        href={`/properties/${property.slug}`}
        aria-label={`View details for ${property.name}`}
        onClick={() =>
          recordEvent("view_details_click", {
            propertyId: property.slug,
            propertyName: property.name,
          })
        }
        className="absolute inset-0 z-10"
      />

      <div className="card-image-wrapper">
        <Image
          src={property.image || "/images/properties/default-prop.jpg"}
          alt={`${property.name} by ${property.builder?.name || "Developer"} in ${property.city}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={priority}
          className="card-image"
        />

        <div aria-hidden="true" className="card-image-overlay" />

        <span className="card-badge">
          {property.category || "Luxury"}
        </span>

        {inCompare ? (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleCompare(property.slug);
            }}
            title="Added to comparison (click to remove)"
            aria-label="Remove from comparison"
            className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20 flex h-6 sm:h-7 items-center gap-1 rounded-full bg-accent px-2 sm:px-2.5 text-[10px] sm:text-[11px] font-bold text-white shadow-sm transition-all hover:bg-accent-hover cursor-pointer border border-accent active:scale-95"
          >
            <IconCheck className="h-3.5 w-3.5 text-white" />
            <span>Added</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleCompare(property.slug);
            }}
            title="Add to comparison"
            aria-label="Add to comparison"
            className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20 flex h-6 sm:h-7 items-center gap-1 rounded-full bg-black/60 px-2 sm:px-2.5 text-[10px] sm:text-[11px] font-semibold text-white backdrop-blur-md transition-all hover:bg-primary cursor-pointer border border-white/20 active:scale-95"
          >
            <IconCompare className="h-3 w-3" />
            <span className="hidden min-[380px]:inline">Compare</span>
          </button>
        )}
      </div>

      {/* Card Body */}
      <div className="card-body">
        <h3 className="card-title line-clamp-1">
          {property.name}
        </h3>

        <p className="card-meta line-clamp-1">
          {property.builder?.name ? `${property.builder.name} • ` : ""}
          {property.locality ? `${property.locality}, ` : ""}{property.city}
        </p>

        <div className="card-details">
          <div className="card-price line-clamp-1">
            {property.priceRangeLabel || (property.priceLakh ? `₹${property.priceLakh} Cr Onwards` : "Price on Request")}
          </div>
          <div className="card-info line-clamp-1">
            {property.configs || "3-4 BHK"} · {property.possession || "Ready to Move"}{property.areaAcres ? ` · ${property.areaAcres} Acres` : ""}
          </div>
        </div>

        <div className="mt-auto pt-2.5 sm:pt-4 flex flex-col items-center gap-1.5 sm:gap-2.5 w-full">
          <Link
            href={`/properties/${property.slug}`}
            onClick={() =>
              recordEvent("view_details_click", {
                propertyId: property.slug,
                propertyName: property.name,
              })
            }
            className="card-btn btn-shine relative z-20 w-full sm:max-w-[200px] text-white"
          >
            <span>View Details</span>
            <IconArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </Link>

          <Link
            href={`/properties/${property.slug}#enquire`}
            onClick={() =>
              recordEvent("enquiry_button_click", {
                propertyId: property.slug,
                propertyName: property.name,
              })
            }
            className="card-btn-secondary relative z-20 w-full sm:max-w-[200px] py-1 sm:py-1.5 text-[11px] sm:text-xs text-white text-center inline-flex items-center justify-center"
          >
            Enquire Now
          </Link>
        </div>
      </div>
    </article>
  );
}
