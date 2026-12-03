"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCompare } from "@/context/CompareContext";
import { Property } from "@/types/property";

const PropertySelectorModal = dynamic(
  () =>
    import("@/components/compare/PropertySelectorModal").then(
      (m) => m.PropertySelectorModal
    ),
  { ssr: false }
);
const FloorPlanPreviewModal = dynamic(
  () =>
    import("@/components/compare/FloorPlanPreviewModal").then(
      (m) => m.FloorPlanPreviewModal
    ),
  { ssr: false }
);
const DelayedEnquiryPopup = dynamic(
  () =>
    import("@/components/common/DelayedEnquiryPopup").then(
      (m) => m.DelayedEnquiryPopup
    ),
  { ssr: false }
);
import {
  IconArrowRight,
  IconCheck,
  IconMapPin,
  IconX,
  IconPhone,
  IconShieldCheck,
  IconBuilding,
  IconMaximize,
  IconShare2,
} from "@/components/Icons";

// Master list of amenities matching the reference design checklist
const AMENITIES_CHECKLIST = [
  "24/7 Security",
  "Amphitheatre",
  "Badminton Court",
  "Basketball Court",
  "Basement / Stilt Parking",
  "Cafeteria & Lounge",
  "CCTV Surveillance",
  "Children's Play Area",
  "Clubhouse",
  "Cricket Pitch",
  "Electric Vehicle (EV) Charging",
  "Fire Fighting System",
  "Gymnasium",
  "High Speed Elevators",
  "Indoor Games Room",
  "Jogging Track",
  "Landscaped Gardens",
  "Multipurpose Hall",
  "Party Lawn",
  "Power Backup",
  "Rainwater Harvesting",
  "Spa & Sauna",
  "Sports Facility",
  "Swimming Pool",
  "Tennis Court",
  "Yoga & Meditation Deck",
];

// Helper to format carpet area
function getCarpetAreaRange(p?: Property): string {
  if (!p) return "On Request";
  if (p.floorPlans && p.floorPlans.length > 0) {
    const areas = p.floorPlans
      .map((fp) => fp.carpetAreaSqFt || fp.areaSqFt)
      .filter((a): a is number => typeof a === "number" && a > 0);
    if (areas.length > 0) {
      const min = Math.min(...areas);
      const max = Math.max(...areas);
      return min === max
        ? `${min.toLocaleString("en-IN")} sq.ft`
        : `${min.toLocaleString("en-IN")} – ${max.toLocaleString("en-IN")} sq.ft`;
    }
  }
  return "On Request";
}

// Buyer Persona generator for Best For section
function getBuyerPersona(p: Property): { tag: string; note: string } {
  const isReady = p.possession?.toLowerCase().includes("ready");
  const isLuxury = (p.priceLakh && p.priceLakh > 250) || p.category?.toLowerCase().includes("luxury");

  if (isReady && isLuxury) {
    return {
      tag: "Immediate Luxury Occupancy",
      note: "Best for HNIs and families seeking ready-to-move ultra-luxury living with fully functional clubhouse and lush landscape.",
    };
  }
  if (isReady) {
    return {
      tag: "Ready-to-Move End Users",
      note: "Ideal for homebuyers who want zero possession risk, instant tax benefits, and immediate rental savings.",
    };
  }
  if (isLuxury) {
    return {
      tag: "High-Appreciation Luxury Seekers",
      note: "Perfect for investors and high-profile buyers looking for expansive sky villas, premium finishes, and maximum capital appreciation.",
    };
  }
  return {
    tag: "Balanced Family Lifestyle",
    note: "Optimal for families looking for balanced amenities, reliable connectivity to schools/hospitals, and strong rental yield.",
  };
}

const OVERVIEW_SPECS: Array<{
  label: string;
  getValue: (p?: Property) => string;
  highlight?: boolean;
  mono?: boolean;
}> = [
  {
    label: "PRICE FROM",
    getValue: (p) => p?.priceRangeLabel || "On Request",
    highlight: true,
  },
  {
    label: "CONFIGURATIONS",
    getValue: (p) => p?.configs || "3-4 BHK",
  },
  {
    label: "POSSESSION",
    getValue: (p) => p?.possession || "Under Construction",
  },
  {
    label: "TOWERS",
    getValue: (p) => (p?.towers ? `${p.towers} Towers` : "Low Density"),
  },
  {
    label: "TOTAL UNITS",
    getValue: (p) => (p?.totalUnits ? `${p.totalUnits} Units` : "Boutique"),
  },
  {
    label: "LAUNCH / POSSESSION DATE",
    getValue: (p) => p?.possessionDate || "RERA Schedule",
  },
  {
    label: "RERA ID",
    getValue: (p) => p?.reraId || "Registration in Progress",
    mono: true,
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
    clearCompare,
  } = useCompare();

  // Active section for sticky sidebar
  const [activeNavSection, setActiveNavSection] = useState("overview");

  // Modal State for Property Selector
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSlotIndex, setModalSlotIndex] = useState<number | null>(null);
  const [modalOldSlug, setModalOldSlug] = useState<string | null>(null);

  // Floor Plan Lightbox Modal State
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxProperty, setLightboxProperty] = useState<Property | null>(null);
  const [lightboxInitialIndex, setLightboxInitialIndex] = useState(0);

  // Active floor plan index per property
  const [activeFloorPlanIndices, setActiveFloorPlanIndices] = useState<Record<string, number>>({});

  // Share confirmation state
  const [copiedShare, setCopiedShare] = useState(false);

  // Delayed 10-Second Enquiry Popup state
  const [isDelayedPopupOpen, setIsDelayedPopupOpen] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // Benchmark fallback pair ensures comparison workspace is never blank
  const displayProperties = useMemo(() => {
    if (selectedProperties.length >= 2) return selectedProperties;
    const defaultPair = allProperties
      .filter((p) => ["county-clove", "experion-saatori"].includes(p.slug))
      .slice(0, 2);
    if (defaultPair.length >= 2) return defaultPair;
    return allProperties.slice(0, 2);
  }, [selectedProperties, allProperties]);

  const count = displayProperties.length;

  // 10-Second Timer for Delayed Enquiry Popup
  useEffect(() => {
    if (isDismissed) return;

    const timer = setTimeout(() => {
      setIsDelayedPopupOpen(true);
    }, 10000);

    return () => clearTimeout(timer);
  }, [isDismissed]);

  const handleCloseDelayedPopup = () => {
    setIsDelayedPopupOpen(false);
    setIsDismissed(true);
  };

  // Smooth scroll to hash anchor on mount (e.g. #floorplans)
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const hash = window.location.hash;
      const elem = document.querySelector(hash);
      if (elem) {
        setTimeout(() => {
          elem.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 350);
      }
    }
  }, []);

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

  const handleOpenLightbox = (property: Property, index: number) => {
    setLightboxProperty(property);
    setLightboxInitialIndex(index);
    setLightboxOpen(true);
  };

  const handleShare = useCallback(() => {
    if (typeof window !== "undefined") {
      if (navigator.share) {
        navigator
          .share({
            title: "Compare NCR Properties - Aastha Realators Homes",
            text: `Comparing ${displayProperties.map((p) => p.name).join(" vs ")}`,
            url: window.location.href,
          })
          .catch(() => {});
      } else {
        navigator.clipboard.writeText(window.location.href);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2500);
      }
    }
  }, [displayProperties]);

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  // Similar Properties for bottom discovery
  const similarProperties = useMemo(() => {
    const currentSlugs = displayProperties.map((p) => p.slug);
    return allProperties.filter((p) => !currentSlugs.includes(p.slug)).slice(0, 3);
  }, [allProperties, displayProperties]);

  // Helper to check amenity availability for a property
  const checkAmenity = (property: Property, amenityName: string): boolean => {
    const q = amenityName.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (property.amenityList && property.amenityList.length > 0) {
      const item = property.amenityList.find(
        (a) => a.label.toLowerCase().replace(/[^a-z0-9]/g, "").includes(q) ||
               q.includes(a.label.toLowerCase().replace(/[^a-z0-9]/g, ""))
      );
      if (item) return item.available;
    }
    if (property.amenities) {
      if (q.includes("pool") && property.amenities.pool) return true;
      if (q.includes("gym") && property.amenities.gym) return true;
      if (q.includes("club") && property.amenities.clubhouse) return true;
      if (q.includes("security") && property.amenities.security) return true;
      if (q.includes("power") && property.amenities.powerBackup) return true;
      if (q.includes("sport") && property.amenities.sports) return true;
      if (q.includes("kid") && property.amenities.kidsArea) return true;
      if (q.includes("park") && (property.amenities.garden || property.amenities.parking)) return true;
    }
    return false;
  };

  const sidebarLinks = [
    { id: "overview", label: "Overview", icon: "✦" },
    { id: "price-config", label: "Price & Configuration", icon: "₹" },
    { id: "amenities", label: "Amenities", icon: "★" },
    { id: "connectivity", label: "Location & Connectivity", icon: "📍" },
    { id: "floorplans", label: "Floor Plans", icon: "📐" },
    { id: "best-for", label: "Best For", icon: "🛡️" },
    { id: "similar-properties", label: "Similar Properties", icon: "🏢" },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 pb-16 lg:pb-24 pt-3 sm:pt-6">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          {/* ========================================================================= */}
          {/* TOP UTILITY ACTION BAR */}
          {/* ========================================================================= */}
          <div className="flex items-center justify-between gap-2 pb-3 sm:pb-4 border-b border-slate-200">
            <Link
              href="/properties"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-700 hover:text-[#0F2A4A] transition-colors"
            >
              <span>&larr; Back to All Properties</span>
            </Link>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 sm:px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-all shadow-2xs cursor-pointer"
              >
                <IconShare2 className="h-3.5 w-3.5 text-slate-700" />
                <span className="hidden sm:inline">{copiedShare ? "Link Copied!" : "Share"}</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 sm:px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-all shadow-2xs cursor-pointer"
              >
                <span>PDF</span>
              </button>

              <button
                type="button"
                onClick={clearCompare}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-rose-700 transition-all cursor-pointer"
              >
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* SHORTLIST CHIP BAR & MANAGE BUTTON */}
          {/* ========================================================================= */}
          <div className="flex items-center justify-between gap-2 py-2.5 sm:py-3 my-1 sm:my-2 border-b border-slate-200 text-xs">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
              <span className="font-extrabold text-slate-900 whitespace-nowrap text-xs sm:text-sm">
                Comparing ({displayProperties.length})
              </span>
              <div className="flex items-center gap-1.5">
                {displayProperties.map((p) => (
                  <div
                    key={p.slug}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white py-0.5 pl-1 pr-2.5 shadow-2xs text-[11px] font-bold text-slate-900 shrink-0"
                  >
                    <div className="relative h-4 w-4 rounded-full overflow-hidden bg-slate-200 shrink-0">
                      <Image src={p.image || "/images/properties/default-prop.jpg"} alt={p.name} fill className="object-cover" />
                    </div>
                    <span className="truncate max-w-[100px] sm:max-w-[140px]">{p.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => openSelectorForSlot(count)}
              className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-[#0F2A4A] hover:bg-[#163A63] text-white px-2.5 sm:px-3 py-1 text-xs font-bold transition-all shadow-2xs cursor-pointer"
            >
              <span>Manage ({displayProperties.length})</span>
            </button>
          </div>

          {/* ========================================================================= */}
          {/* TWO-COLUMN WORKSPACE: LEFT STICKY SIDEBAR + RIGHT COMPARISON SECTIONS */}
          {/* ========================================================================= */}
          <div className="mt-3 sm:mt-4 flex flex-col lg:flex-row items-start gap-4 lg:gap-6">
            {/* --------------------------------------------------------------------- */}
            {/* LEFT SIDEBAR (STICKY ON DESKTOP, HORIZONTAL STICKY NAV ON MOBILE) */}
            {/* --------------------------------------------------------------------- */}
            <aside className="w-full lg:w-60 shrink-0 sticky top-14 sm:top-16 lg:top-20 z-30 lg:z-auto space-y-4">
              {/* Category Navigation Card */}
              <div className="rounded-xl lg:rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-md lg:bg-white p-1.5 sm:p-2.5 shadow-xs">
                <nav className="flex lg:flex-col gap-1 sm:gap-1.5 overflow-x-auto lg:overflow-visible no-scrollbar text-xs">
                  {sidebarLinks.map((link) => {
                    const isActive = activeNavSection === link.id;
                    return (
                      <a
                        key={link.id}
                        href={`#${link.id}`}
                        onClick={() => setActiveNavSection(link.id)}
                        className={`flex items-center gap-1.5 sm:gap-2.5 rounded-lg sm:rounded-xl px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                          isActive
                            ? "bg-[#0F2A4A] text-white shadow-xs"
                            : "bg-slate-50 text-slate-800 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
                        }`}
                      >
                        <span className="text-xs opacity-90">{link.icon}</span>
                        <span>{link.label}</span>
                      </a>
                    );
                  })}
                </nav>
              </div>

              {/* Consultation Card (Desktop Left Sidebar) */}
              <div className="hidden lg:block rounded-2xl border border-slate-200 bg-gradient-to-b from-white via-slate-50/70 to-slate-100/80 p-4 shadow-xs text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F2A4A]/10 text-[#0F2A4A] mb-2.5">
                  <IconPhone className="h-6 w-6 text-[#0F2A4A]" />
                </div>
                <h4 className="text-sm font-extrabold text-slate-900 leading-snug">
                  Need Help to Decide?
                </h4>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed font-medium">
                  Talk to our certified property experts for unbiased advice &amp; site visits.
                </p>
                <button
                  type="button"
                  onClick={() => setIsDelayedPopupOpen(true)}
                  className="mt-3.5 w-full rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white py-2.5 px-3 text-xs font-extrabold shadow-xs transition-all cursor-pointer"
                >
                  Talk to an Expert
                </button>
                <span className="block mt-2 text-[10px] text-slate-500 font-semibold">
                  Free consultation • No obligation
                </span>
              </div>
            </aside>

            {/* --------------------------------------------------------------------- */}
            {/* RIGHT COMPARISON WORKSPACE */}
            {/* --------------------------------------------------------------------- */}
            <div className="flex-1 w-full min-w-0 space-y-4 sm:space-y-6">
              {/* =================================================================== */}
              {/* TOP PROPERTY CARDS WITH "VS" BADGE */}
              {/* =================================================================== */}
              <div className="relative">
                <div
                  className={`grid gap-2 sm:gap-4 lg:gap-6 ${
                    displayProperties.length === 3
                      ? "grid-cols-2 sm:grid-cols-3"
                      : displayProperties.length >= 4
                      ? "grid-cols-2 sm:grid-cols-4"
                      : "grid-cols-2"
                  }`}
                >
                  {displayProperties.map((p, idx) => (
                    <div
                      key={p.slug}
                      className="relative flex flex-col justify-between rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-2 sm:p-4 shadow-xs overflow-hidden"
                    >
                      {/* Image Thumbnail Container */}
                      <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden rounded-lg sm:rounded-xl bg-slate-100">
                        <Image
                          src={p.image || "/images/properties/default-prop.jpg"}
                          alt={p.name}
                          fill
                          sizes="(max-width: 640px) 50vw, 400px"
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />

                        {/* Top Left Badge */}
                        <span className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 rounded-md bg-white border border-slate-200/80 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-extrabold text-[#0F2A4A] shadow-xs">
                          {p.category || "Luxury"}
                        </span>

                        {/* Top Right Remove X Button */}
                        <button
                          type="button"
                          onClick={() => removeFromCompare(p.slug)}
                          className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 hover:bg-rose-600 text-white transition-colors cursor-pointer shadow-xs"
                          title={`Remove ${p.name}`}
                          aria-label={`Remove ${p.name}`}
                        >
                          <IconX className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Property Titles */}
                      <div className="pt-2 sm:pt-3 pb-2">
                        <span className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-[#0F2A4A] truncate block">
                          {p.builder?.name || "Verified Builder"}
                        </span>
                        <h3 className="text-xs sm:text-base font-extrabold text-slate-900 leading-tight truncate mt-0.5">
                          <Link href={`/properties/${p.slug}`} className="hover:text-[#0F2A4A]">
                            {p.name}
                          </Link>
                        </h3>
                        <p className="text-[10px] sm:text-xs text-slate-600 mt-0.5 truncate font-medium">
                          {p.locality ? `${p.locality}, ` : ""}{p.city}
                        </p>
                      </div>

                      {/* Card Action Buttons: Swap + View Details */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1 sm:gap-2 pt-2 border-t border-slate-200">
                        <button
                          type="button"
                          onClick={() => openSelectorForSlot(idx, p.slug)}
                          className="w-full sm:flex-1 rounded-lg sm:rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 py-1.5 px-2 text-center text-[10px] sm:text-xs font-bold transition-colors cursor-pointer"
                        >
                          Swap
                        </button>
                        <Link
                          href={`/properties/${p.slug}`}
                          className="w-full sm:flex-1 rounded-lg sm:rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white py-1.5 px-2 text-center text-[10px] sm:text-xs font-extrabold shadow-2xs transition-colors"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Central "VS" Badge (Visible on Mobile & Desktop) */}
                {displayProperties.length === 2 && (
                  <div className="absolute left-1/2 top-1/4 sm:top-1/3 -translate-x-1/2 -translate-y-1/2 z-20 flex h-7 w-7 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[#0F2A4A] border-2 border-white text-white font-extrabold text-[10px] sm:text-xs shadow-md">
                    VS
                  </div>
                )}
              </div>

              {/* =================================================================== */}
              {/* SECTION 1: GENERAL OVERVIEW (Mobile Native Stacked / Desktop 3-Col) */}
              {/* =================================================================== */}
              <div id="overview" className="scroll-mt-28 rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-3 sm:p-6 shadow-xs">
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mb-3 sm:mb-4 pb-2 border-b border-slate-200">
                  General Overview
                </h3>

                <div className="space-y-2 text-xs">
                  {displayProperties.length === 2 ? (
                    // Classic 2-property Creators Arena layout
                    OVERVIEW_SPECS.map((row, i) => (
                      <div
                        key={row.label}
                        className={`grid grid-cols-2 sm:grid-cols-12 items-center p-2 sm:p-2.5 rounded-xl border border-slate-100 ${
                          i % 2 === 0 ? "bg-slate-50/80" : "bg-white"
                        }`}
                      >
                        {/* Center Specification Pill: Full 2 cols on mobile, center 2 cols on sm+ */}
                        <div className="col-span-2 sm:col-span-2 sm:order-2 text-center pb-2 sm:pb-0">
                          <span className="inline-block rounded-md bg-slate-100 text-[#0F2A4A] border border-slate-300 px-2 sm:px-2.5 py-1 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-center">
                            {row.label}
                          </span>
                        </div>

                        {/* Left Property Value */}
                        <div className="col-span-1 sm:col-span-5 sm:order-1 text-center sm:text-right pr-1 sm:pr-4 border-r sm:border-r-0 border-slate-200">
                          <span
                            className={`${
                              row.highlight
                                ? "text-xs sm:text-sm font-extrabold text-[#0F2A4A]"
                                : row.mono
                                ? "font-mono text-[10px] sm:text-xs font-bold text-slate-800 break-all"
                                : "font-bold text-slate-900 text-[11px] sm:text-xs"
                            }`}
                          >
                            {row.getValue(displayProperties[0])}
                          </span>
                        </div>

                        {/* Right Property Value */}
                        <div className="col-span-1 sm:col-span-5 sm:order-3 text-center sm:text-left pl-1 sm:pl-4">
                          <span
                            className={`${
                              row.highlight
                                ? "text-xs sm:text-sm font-extrabold text-[#0F2A4A]"
                                : row.mono
                                ? "font-mono text-[10px] sm:text-xs font-bold text-slate-800 break-all"
                                : "font-bold text-slate-900 text-[11px] sm:text-xs"
                            }`}
                          >
                            {row.getValue(displayProperties[1])}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    // 3 or more properties: Dynamic multi-column comparison table
                    <div className="space-y-2">
                      {/* Property Column Headers */}
                      <div className="flex items-center py-2 px-2 sm:px-3 bg-slate-100 border border-slate-200 rounded-xl font-extrabold text-[#0F2A4A] text-[10px] sm:text-xs">
                        <div className="w-1/3 sm:w-1/4 text-slate-700 uppercase tracking-wider pl-1">
                          Specification
                        </div>
                        <div className="w-2/3 sm:w-3/4 flex items-center">
                          {displayProperties.map((p) => (
                            <div key={p.slug} className="flex-1 text-center truncate px-1 font-extrabold text-[#0F2A4A]">
                              {p.name}
                            </div>
                          ))}
                        </div>
                      </div>

                      {OVERVIEW_SPECS.map((row, i) => (
                        <div
                          key={row.label}
                          className={`flex items-center p-2 sm:p-2.5 rounded-xl border border-slate-100 ${
                            i % 2 === 0 ? "bg-slate-50/80" : "bg-white"
                          }`}
                        >
                          <div className="w-1/3 sm:w-1/4 pl-1">
                            <span className="inline-block rounded-md bg-slate-100 text-[#0F2A4A] border border-slate-300 px-1.5 sm:px-2 py-0.5 sm:py-1 text-[8px] sm:text-[10px] font-extrabold uppercase tracking-wider">
                              {row.label}
                            </span>
                          </div>

                          <div className="w-2/3 sm:w-3/4 flex items-center">
                            {displayProperties.map((p) => (
                              <div key={p.slug} className="flex-1 text-center px-1">
                                <span
                                  className={`${
                                    row.highlight
                                      ? "text-[10px] sm:text-sm font-extrabold text-[#0F2A4A]"
                                      : row.mono
                                      ? "font-mono text-[8px] sm:text-xs font-bold text-slate-800 break-all"
                                      : "font-bold text-slate-900 text-[9px] sm:text-xs"
                                  }`}
                                >
                                  {row.getValue(p)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* =================================================================== */}
              {/* SECTION 2: PRICE & CONFIGURATION */}
              {/* =================================================================== */}
              <div id="price-config" className="scroll-mt-28 rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-3 sm:p-6 shadow-xs">
                <div className="flex items-center gap-2 mb-3 sm:mb-4 pb-2 border-b border-slate-200">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#0F2A4A]/10 text-[#0F2A4A] font-extrabold text-xs">
                    ₹
                  </span>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Price &amp; Configuration
                  </h3>
                </div>

                {displayProperties.length === 2 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-12 items-center p-3 sm:p-4 rounded-xl bg-slate-50/80 border border-slate-200 text-xs">
                    {/* Center Specification Pill: Full 2 cols on mobile, center 2 cols on sm+ */}
                    <div className="col-span-2 sm:col-span-2 sm:order-2 text-center pb-3 sm:pb-0">
                      <span className="inline-block rounded-md bg-slate-100 text-[#0F2A4A] border border-slate-300 px-2 sm:px-2.5 py-1 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-center">
                        PRICE &amp; AREA
                      </span>
                    </div>

                    {/* Left Column */}
                    <div className="col-span-1 sm:col-span-5 sm:order-1 text-center sm:text-right pr-2 sm:pr-4 space-y-1 border-r sm:border-r-0 border-slate-200">
                      <div className="text-xs sm:text-base font-extrabold text-[#0F2A4A]">
                        {displayProperties[0]?.priceRangeLabel}
                      </div>
                      <div className="text-[10px] sm:text-xs text-slate-700 font-semibold">
                        {displayProperties[0]?.pricePerSqFt
                          ? `₹${displayProperties[0].pricePerSqFt.toLocaleString("en-IN")} / sq.ft`
                          : "Price on request"}
                      </div>
                      <div className="text-[10px] sm:text-xs font-bold text-emerald-800 bg-emerald-50 rounded px-1.5 py-0.5 inline-block border border-emerald-200">
                        Carpet: {getCarpetAreaRange(displayProperties[0])}
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="col-span-1 sm:col-span-5 sm:order-3 text-center sm:text-left pl-2 sm:pl-4 space-y-1">
                      <div className="text-xs sm:text-base font-extrabold text-[#0F2A4A]">
                        {displayProperties[1]?.priceRangeLabel}
                      </div>
                      <div className="text-[10px] sm:text-xs text-slate-700 font-semibold">
                        {displayProperties[1]?.pricePerSqFt
                          ? `₹${displayProperties[1].pricePerSqFt.toLocaleString("en-IN")} / sq.ft`
                          : "Price on request"}
                      </div>
                      <div className="text-[10px] sm:text-xs font-bold text-emerald-800 bg-emerald-50 rounded px-1.5 py-0.5 inline-block border border-emerald-200">
                        Carpet: {getCarpetAreaRange(displayProperties[1])}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 sm:p-4 rounded-xl bg-slate-50/80 border border-slate-200 space-y-3">
                    <div className="text-center">
                      <span className="inline-block rounded-md bg-slate-100 text-[#0F2A4A] border border-slate-300 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-center">
                        PRICE &amp; AREA SPECIFICATIONS
                      </span>
                    </div>
                    <div className={`grid gap-2 sm:gap-4 ${
                      displayProperties.length === 3
                        ? "grid-cols-1 sm:grid-cols-3"
                        : "grid-cols-1 sm:grid-cols-2 md:grid-cols-4"
                    }`}>
                      {displayProperties.map((p) => (
                        <div key={p.slug} className="rounded-xl border border-slate-200 bg-white p-3 text-center space-y-1.5 shadow-2xs">
                          <span className="text-[10px] font-extrabold text-[#0F2A4A] uppercase tracking-wider block truncate">
                            {p.name}
                          </span>
                          <div className="text-xs sm:text-base font-extrabold text-[#0F2A4A]">
                            {p.priceRangeLabel}
                          </div>
                          <div className="text-[10px] sm:text-xs text-slate-700 font-semibold">
                            {p.pricePerSqFt
                              ? `₹${p.pricePerSqFt.toLocaleString("en-IN")} / sq.ft`
                              : "Price on request"}
                          </div>
                          <div className="text-[10px] sm:text-xs font-bold text-emerald-800 bg-emerald-50 rounded px-1.5 py-0.5 inline-block border border-emerald-200">
                            Carpet: {getCarpetAreaRange(p)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* =================================================================== */}
              {/* SECTION 3: AMENITIES CHECKLIST */}
              {/* =================================================================== */}
              <div id="amenities" className="scroll-mt-28 rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-3 sm:p-6 shadow-xs">
                <div className="flex items-center gap-2 mb-3 sm:mb-4 pb-2 border-b border-slate-200">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#0F2A4A]/10 text-[#0F2A4A] font-extrabold text-xs">
                    ✦
                  </span>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Amenities Comparison Checklist
                  </h3>
                </div>

                <div className="divide-y divide-slate-100 text-xs">
                  {/* Table Header Row */}
                  <div className="flex items-center py-2 px-2 bg-slate-100 border-b border-slate-200 rounded-t-xl font-extrabold text-slate-800 text-[10px] sm:text-xs">
                    <div className="w-5/12 sm:w-1/3 pl-1 uppercase tracking-wider text-slate-700 truncate">
                      Amenity Specification
                    </div>
                    <div className="w-7/12 sm:w-2/3 flex items-center">
                      {displayProperties.map((p) => (
                        <div key={p.slug} className="flex-1 text-center truncate px-1 text-[#0F2A4A] font-extrabold">
                          {p.name}
                        </div>
                      ))}
                    </div>
                  </div>

                  {AMENITIES_CHECKLIST.map((amenity) => (
                    <div key={amenity} className="flex items-center py-2.5 px-2 hover:bg-slate-50 transition-colors">
                      {/* Amenity Title */}
                      <div className="w-5/12 sm:w-1/3 font-bold text-slate-900 text-xs sm:text-sm pr-2 truncate">
                        {amenity}
                      </div>

                      {/* Dynamic Property Availability Indicators */}
                      <div className="w-7/12 sm:w-2/3 flex items-center">
                        {displayProperties.map((p) => {
                          const has = checkAmenity(p, amenity);
                          return (
                            <div key={p.slug} className="flex-1 text-center">
                              {has ? (
                                <span className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 shadow-2xs font-bold">
                                  <IconCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                                </span>
                              ) : (
                                <span className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-rose-100 text-rose-600 shadow-2xs font-bold">
                                  <IconX className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* =================================================================== */}
              {/* SECTION 4: LOCATION & CONNECTIVITY */}
              {/* =================================================================== */}
              <div id="connectivity" className="scroll-mt-28 rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-3 sm:p-6 shadow-xs">
                <div className="flex items-center gap-2 mb-3 sm:mb-4 pb-2 border-b border-slate-200">
                  <IconMapPin className="h-5 w-5 text-[#0F2A4A]" />
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Location &amp; Connectivity
                  </h3>
                </div>

                <div
                  className={`grid gap-2 sm:gap-4 ${
                    displayProperties.length === 3
                      ? "grid-cols-2 md:grid-cols-3"
                      : displayProperties.length >= 4
                      ? "grid-cols-2 lg:grid-cols-4"
                      : "grid-cols-2"
                  }`}
                >
                  {displayProperties.map((p) => (
                    <div key={p.slug} className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 sm:p-4 space-y-2.5 sm:space-y-3 min-w-0">
                      <div>
                        <span className="text-[10px] font-extrabold text-[#0F2A4A] uppercase tracking-wider">
                          Transit Nodes
                        </span>
                        <h4 className="text-xs sm:text-base font-extrabold text-slate-900 truncate">{p.name}</h4>
                        <p className="text-[11px] sm:text-xs text-slate-600 font-medium truncate">{p.locality ? `${p.locality}, ` : ""}{p.city}</p>
                      </div>

                      <ul className="space-y-1.5 sm:space-y-2 text-[11px] sm:text-xs text-slate-800 pt-1">
                        <li className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 pb-1 border-b border-slate-200">
                          <span className="text-slate-600 font-medium">Nearest Metro</span>
                          <span className="font-extrabold text-slate-900">{p.location?.metroKm ? `${p.location.metroKm} km` : "Expressway Metro Corridor"}</span>
                        </li>
                        <li className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 pb-1 border-b border-slate-200">
                          <span className="text-slate-600 font-medium">Noida Int&apos;l Airport</span>
                          <span className="font-extrabold text-slate-900">{p.location?.airportKm ? `${p.location.airportKm} km` : "Direct Highway Corridor"}</span>
                        </li>
                        <li className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 pb-1 border-b border-slate-200">
                          <span className="text-slate-600 font-medium">Hospitals</span>
                          <span className="font-extrabold text-slate-900">{p.location?.hospitalKm ? `${p.location.hospitalKm} km` : "5–10 Mins"}</span>
                        </li>
                        <li className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5">
                          <span className="text-slate-600 font-medium">Leading Schools</span>
                          <span className="font-extrabold text-slate-900">{p.location?.schoolKm ? `${p.location.schoolKm} km` : "3–5 Mins"}</span>
                        </li>
                      </ul>

                      {/* Visual Transit Graphic Representation */}
                      <div className="relative h-16 sm:h-20 w-full rounded-lg bg-white flex items-center justify-around px-1.5 sm:px-2 text-[9px] sm:text-[10px] text-slate-700 font-bold overflow-hidden border border-slate-200 shadow-2xs">
                        <div className="flex flex-col items-center">
                          <span className="h-5 w-5 sm:h-6 sm:w-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs font-bold">M</span>
                          <span className="mt-1 font-bold text-slate-800">Metro</span>
                        </div>
                        <div className="h-0.5 flex-1 bg-slate-300 mx-1" />
                        <div className="flex flex-col items-center">
                          <span className="h-6 w-6 sm:h-7 sm:w-7 rounded-full bg-[#0F2A4A] text-white flex items-center justify-center shadow-xs text-[10px] sm:text-xs font-bold">P</span>
                          <span className="mt-1 font-bold text-[#0F2A4A]">Project</span>
                        </div>
                        <div className="h-0.5 flex-1 bg-slate-300 mx-1" />
                        <div className="flex flex-col items-center">
                          <span className="h-5 w-5 sm:h-6 sm:w-6 rounded-full bg-[#D4A017] text-white flex items-center justify-center shadow-xs font-bold">A</span>
                          <span className="mt-1 font-bold text-slate-800">Airport</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* =================================================================== */}
              {/* SECTION 5: FLOOR PLANS (#floorplans) */}
              {/* =================================================================== */}
              <div id="floorplans" className="scroll-mt-28 rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-3 sm:p-6 shadow-xs">
                <div className="flex items-center gap-2 mb-3 sm:mb-4 pb-2 border-b border-slate-200">
                  <IconBuilding className="h-5 w-5 text-[#0F2A4A]" />
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Floor Plans &amp; Architectural Blueprints
                  </h3>
                </div>

                <div
                  className={`grid gap-2 sm:gap-4 lg:gap-6 ${
                    displayProperties.length === 3
                      ? "grid-cols-2 lg:grid-cols-3"
                      : displayProperties.length >= 4
                      ? "grid-cols-2 lg:grid-cols-4"
                      : "grid-cols-2"
                  }`}
                >
                  {displayProperties.map((p) => {
                    const allPlans = p.floorPlans || [];
                    const activeIdx = activeFloorPlanIndices[p.slug] ?? 0;
                    const activePlan = allPlans[activeIdx] || allPlans[0];

                    return (
                      <div key={p.slug} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 sm:p-4 min-w-0">
                        {/* Floor Plan Variant Selector Chips */}
                        <div className="space-y-1 mb-2.5 sm:mb-3">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0F2A4A] truncate block">
                            {p.name}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                            Variants ({allPlans.length})
                          </span>
                          <div className="flex flex-col gap-1.5 max-h-36 sm:max-h-40 overflow-y-auto pr-0.5 no-scrollbar">
                            {allPlans.map((fp, fIdx) => {
                              const isSelected = fIdx === activeIdx;
                              return (
                                <button
                                  key={`${fp.config}-${fp.areaSqFt}-${fIdx}`}
                                  type="button"
                                  onClick={() =>
                                    setActiveFloorPlanIndices((prev) => ({
                                      ...prev,
                                      [p.slug]: fIdx,
                                    }))
                                  }
                                  className={`flex items-center justify-between gap-1.5 rounded-lg px-2 py-1.5 sm:px-2.5 sm:py-2 text-[11px] sm:text-xs font-bold transition-all cursor-pointer border text-left min-w-0 ${
                                    isSelected
                                      ? "bg-[#0F2A4A] text-white border-[#0F2A4A] shadow-xs"
                                      : "bg-white text-slate-900 border-slate-300 hover:border-slate-400 hover:bg-slate-50"
                                  }`}
                                >
                                  <span className="truncate">{fp.config}</span>
                                  {fp.areaSqFt && (
                                    <span className={`text-[10px] sm:text-[11px] font-mono font-bold shrink-0 ${isSelected ? "text-amber-300" : "text-slate-700"}`}>
                                      {fp.areaSqFt.toLocaleString("en-IN")} sq.ft
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Architectural Blueprint Drawing Container */}
                        <div className="pt-2 flex-1 flex flex-col justify-between">
                          {activePlan?.image ? (
                            <div
                              onClick={() => handleOpenLightbox(p, activeIdx)}
                              className="group relative aspect-[4/3] w-full rounded-xl border border-slate-200 bg-white p-1.5 sm:p-2 flex items-center justify-center cursor-zoom-in overflow-hidden shadow-2xs hover:border-[#0F2A4A]/50 transition-all"
                            >
                              <Image
                                src={activePlan.image}
                                alt={`${p.name} ${activePlan.config}`}
                                fill
                                className="object-contain p-1.5 sm:p-2 transition-transform duration-300 group-hover:scale-105"
                                sizes="(max-width: 640px) 45vw, 400px"
                              />

                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-[#0F2A4A] shadow-sm">
                                  <IconMaximize className="h-3.5 w-3.5" />
                                  <span>Zoom Blueprint</span>
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div className="aspect-[4/3] w-full rounded-xl border border-dashed border-slate-300 bg-white flex flex-col items-center justify-center text-center p-2 sm:p-3">
                              <span className="text-[11px] sm:text-xs font-bold text-slate-800">Floor Plan on Request</span>
                              <p className="text-[10px] text-slate-500 mt-0.5 font-medium">Verified with UP-RERA</p>
                            </div>
                          )}

                          {/* Footer: Config & View Floor Plan Button */}
                          <div className="mt-2.5 sm:mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 pt-2 border-t border-slate-200">
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">{activePlan?.config || "Layout"}</div>
                              <div className="text-[10px] sm:text-[11px] text-slate-600 font-semibold">
                                {activePlan?.areaSqFt ? `${activePlan.areaSqFt.toLocaleString("en-IN")} sq.ft` : "Super Area"}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleOpenLightbox(p, activeIdx)}
                              className="btn-unstyled text-[11px] sm:text-xs font-bold text-accent hover:text-[#B98A0F] inline-flex items-center gap-1 cursor-pointer !bg-transparent self-start sm:self-auto"
                            >
                              <span className="text-accent hover:text-[#B98A0F]">View Plan</span>
                              <IconArrowRight className="h-3 w-3 text-accent" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* =================================================================== */}
              {/* SECTION 6: BEST FOR (Advisory Verdict Card) */}
              {/* =================================================================== */}
              <div id="best-for" className="scroll-mt-28 rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-3 sm:p-6 shadow-xs">
                <div className="flex items-center gap-2 mb-3 sm:mb-4 pb-2 border-b border-slate-200">
                  <IconShieldCheck className="h-5 w-5 text-[#0F2A4A]" />
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Best For (Advisory Verdict)
                  </h3>
                </div>

                <div
                  className={`grid gap-2 sm:gap-4 ${
                    displayProperties.length === 3
                      ? "grid-cols-2 md:grid-cols-3"
                      : displayProperties.length >= 4
                      ? "grid-cols-2 lg:grid-cols-4"
                      : "grid-cols-2"
                  }`}
                >
                  {displayProperties.map((p) => {
                    const persona = getBuyerPersona(p);
                    return (
                      <div key={p.slug} className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 sm:p-4 min-w-0">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0F2A4A] block truncate">
                          {p.name}
                        </span>
                        <h4 className="text-xs sm:text-base font-extrabold text-slate-900 mt-0.5 leading-snug">{persona.tag}</h4>
                        <p className="text-[11px] sm:text-xs text-slate-700 mt-1.5 leading-relaxed font-medium">{persona.note}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Mobile Consultation Banner (Right after comparison, before similar properties) */}
              <div className="lg:hidden rounded-xl border border-slate-200 bg-gradient-to-r from-slate-50 via-white to-slate-100 p-4 shadow-xs text-center space-y-2">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2A4A]/10 text-[#0F2A4A]">
                  <IconPhone className="h-5 w-5 text-[#0F2A4A]" />
                </div>
                <h4 className="text-sm font-extrabold text-slate-900">
                  Need Help to Decide?
                </h4>
                <p className="text-xs text-slate-600 font-medium">
                  Talk to our certified property experts for unbiased advice &amp; site visits.
                </p>
                <button
                  type="button"
                  onClick={() => setIsDelayedPopupOpen(true)}
                  className="w-full rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white py-2.5 px-3 text-xs font-extrabold shadow-xs transition-all cursor-pointer"
                >
                  Talk to an Expert
                </button>
              </div>

              {/* =================================================================== */}
              {/* SECTION 7: SIMILAR PROPERTIES (Explore Cards) */}
              {/* =================================================================== */}
              <div id="similar-properties" className="scroll-mt-28 rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-3 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between mb-3 sm:mb-4 pb-2 border-b border-slate-200">
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Similar Properties to Explore
                  </h3>
                  <Link
                    href="/properties"
                    className="text-xs font-bold text-[#0F2A4A] hover:text-[#D4A017] inline-flex items-center gap-1"
                  >
                    <span>View All 54+</span>
                    <IconArrowRight className="h-3 w-3" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {similarProperties.map((p) => (
                    <div
                      key={p.slug}
                      className="group flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white hover:border-[#0F2A4A]/50 hover:shadow-md transition-all"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                        <Image
                          src={p.image || "/images/properties/default-prop.jpg"}
                          alt={p.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-2 left-2 rounded-md bg-white/95 backdrop-blur-xs px-2 py-0.5 text-[9px] font-extrabold text-[#0F2A4A] shadow-xs">
                          {p.city}
                        </span>
                      </div>

                      <div className="p-3 flex flex-col flex-1 justify-between">
                        <div>
                          <span className="text-[9px] font-extrabold text-[#0F2A4A] uppercase block">
                            {p.builder?.name}
                          </span>
                          <h4 className="text-xs font-bold text-slate-900 truncate mt-0.5">
                            {p.name}
                          </h4>
                          <p className="text-xs font-extrabold text-slate-900 mt-1">
                            {p.priceRangeLabel}
                          </p>
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => addToCompare(p.slug)}
                            className="rounded-lg bg-[#0F2A4A] hover:bg-[#163A63] text-white px-2.5 py-1 text-[11px] font-bold transition-all shadow-2xs cursor-pointer inline-flex items-center gap-1 active:scale-95"
                          >
                            + Compare
                          </button>
                          <Link
                            href={`/properties/${p.slug}`}
                            className="text-[10px] font-bold text-[#0F2A4A] hover:text-[#D4A017]"
                          >
                            View &rarr;
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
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

      {/* Interactive Floor Plan Lightbox Modal */}
      <FloorPlanPreviewModal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        property={lightboxProperty}
        floorPlans={lightboxProperty?.floorPlans || []}
        initialIndex={lightboxInitialIndex}
      />

      {/* Delayed 10-Second Enquiry Popup */}
      <DelayedEnquiryPopup
        selectedProperties={displayProperties}
        isOpen={isDelayedPopupOpen}
        onClose={handleCloseDelayedPopup}
        source="Compare Page Delayed Enquiry"
        customTitle="Compare NCR Developments"
        customSubtitle="Get verified price sheets, layout comparisons, and schedule a chauffeur-driven site visit across your shortlisted projects."
      />

      <Footer />
    </div>
  );
}
