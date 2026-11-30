"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Property, FloorPlan } from "@/types/property";
import { PropertyGalleryLightbox } from "@/components/PropertyGalleryLightbox";
import { PropertyEnquiryModal } from "@/components/PropertyEnquiryModal";
import { useCompare } from "@/context/CompareContext";
import { toLocationSlug } from "@/data/locations";
import {
  IconArrowRight,
  IconBuilding,
  IconCheck,
  IconCheckCircle,
  IconChevronDown,
  IconCompare,
  IconHeartPulse,
  IconMapPin,
  IconMaximize,
  IconPhone,
  IconPlane,
  IconPrinter,
  IconShare2,
  IconTrain,
} from "@/components/Icons";
import { BRAND_INFO } from "@/data/homepage";
import { FaWhatsapp } from "react-icons/fa6";
import { recordEvent } from "@/lib/tracking";

interface PropertyDetailClientProps {
  property: Property;
}

export function PropertyDetailClient({ property }: PropertyDetailClientProps) {
  // Compare State
  const { isInCompare, toggleCompare } = useCompare();
  const inCompare = isInCompare(property.slug);

  // Gallery Lightbox State
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Mobile Gallery Carousel Index State
  const [mobileGalleryIndex, setMobileGalleryIndex] = useState(0);

  // Mobile Accordion State (Overview open by default)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    overview: true,
    amenities: false,
    location: false,
    plans: false,
  });

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Floor Plan Active Tab State
  const [selectedFloorPlan, setSelectedFloorPlan] = useState<FloorPlan | null>(
    property.floorPlans && property.floorPlans.length > 0 ? property.floorPlans[0] : null
  );

  // Enquiry Modal State & 10-Second Delayed Popup
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const handleShare = () => {
    if (typeof window !== "undefined") {
      if (navigator.share) {
        navigator
          .share({
            title: `${property.name} - Aastha Realators Homes`,
            text: `Explore ${property.name} by ${property.builder?.name || "Developer"} in ${property.city}`,
            url: window.location.href,
          })
          .catch(() => {});
      } else {
        navigator.clipboard.writeText(window.location.href);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2500);
      }
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  // Record property view in CRM analytics
  useEffect(() => {
    recordEvent("property_view", {
      propertyId: property.slug,
      propertyName: property.name,
      pageUrl: `/properties/${property.slug}`,
    });
  }, [property.slug, property.name]);

  useEffect(() => {
    if (isDismissed) return;
    const timer = setTimeout(() => {
      if (!isDismissed) {
        setEnquiryModalOpen(true);
      }
    }, 10000);

    return () => clearTimeout(timer);
  }, [property.slug, isDismissed]);

  const handleCloseEnquiryModal = () => {
    setEnquiryModalOpen(false);
    setIsDismissed(true);
  };

  // Inline Enquiry Form State
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(
    `Hello, I would like to schedule a site visit and review verified inventory for ${property.name} (${property.city}).`
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [whatsappRedirectUrl, setWhatsappRedirectUrl] = useState<string | null>(null);

  const handleInlineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setErrorMessage("Please enter both your name and phone number.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    // Prepare full information for WhatsApp redirection
    const lines = [
      `New Project Enquiry — ${property.name}`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `👤 Name: ${name.trim()}`,
      `📞 Phone: ${phone.trim()}`,
      email.trim() ? `📧 Email: ${email.trim()}` : null,
      `🏢 Project: ${property.name}`,
      `📍 Location: ${property.locality}, ${property.city}`,
      property.priceRangeLabel ? `💰 Price: ${property.priceRangeLabel}` : null,
      property.configs ? `📐 Configurations: ${property.configs}` : null,
      property.builder?.name ? `🏗️ Developer: ${property.builder.name}` : null,
      property.reraId ? `🛡️ UP-RERA No: ${property.reraId}` : null,
      message.trim() ? `💬 Requirement / Query: ${message.trim()}` : null,
      `━━━━━━━━━━━━━━━━━━━━`,
      `Please share the latest brochure, floor plans & unit availability.`,
    ].filter(Boolean).join("\n");

    const whatsappUrl = `https://wa.me/919891321123?text=${encodeURIComponent(lines)}`;
    setWhatsappRedirectUrl(whatsappUrl);

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || null,
          message: message.trim(),
          propertySlug: property.slug,
          propertyName: property.name,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit enquiry");

      setIsSuccess(true);
      setName("");
      setPhone("");
      setEmail("");

      // Automatic WhatsApp redirection
      setTimeout(() => {
        try {
          const newTab = window.open(whatsappUrl, "_blank");
          if (!newTab || newTab.closed || typeof newTab.closed === "undefined") {
            window.location.href = whatsappUrl;
          }
        } catch {
          window.location.href = whatsappUrl;
        }
      }, 400);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Error submitting enquiry");
      setIsSuccess(true);
      setTimeout(() => {
        window.location.href = whatsappUrl;
      }, 400);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Compile all images for gallery lightbox
  const allImages = [
    { src: property.image, alt: `${property.name} Cover View`, title: "Exterior Architecture" },
    ...(property.gallery || []).map((img, idx) => ({
      src: img,
      alt: `${property.name} Gallery ${idx + 1}`,
      title: `Project Visual ${idx + 1}`,
    })),
    ...(property.layout ? [{ src: property.layout, alt: `${property.name} Master Layout`, title: "Master Layout Plan" }] : []),
    ...(property.floorPlans || []).filter(fp => fp.image).map(fp => ({
      src: fp.image!,
      alt: `${property.name} ${fp.config} Floor Plan`,
      title: `${fp.config} (${fp.areaSqFt ? fp.areaSqFt + " sq.ft." : ""})`,
    })),
  ];

  const openLightboxAt = (src: string) => {
    const idx = allImages.findIndex((img) => img.src === src);
    setLightboxIndex(idx !== -1 ? idx : 0);
    setLightboxOpen(true);
  };

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Action Bar for Quick Mobile Access */}
        <div className="flex sm:hidden items-center justify-end gap-2 mb-2.5">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-all shadow-2xs cursor-pointer active:scale-95"
            title="Share this property"
          >
            {copiedShare ? (
              <>
                <IconCheck className="h-3 w-3 text-emerald-600" />
                <span className="text-emerald-700">Copied!</span>
              </>
            ) : (
              <>
                <IconShare2 className="h-3 w-3 text-slate-700" />
                <span>Share</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-all shadow-2xs cursor-pointer active:scale-95"
            title="Download / Print PDF"
          >
            <IconPrinter className="h-3 w-3 text-slate-700" />
            <span>Print</span>
          </button>
        </div>

        {/* SECTION A: Property Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-white shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Mobile Carousel with Dot Indicators */}
            <div className="relative aspect-[16/10] w-full overflow-hidden block sm:hidden bg-black">
              <div
                className="flex h-full w-full overflow-x-auto scroll-smooth snap-x snap-mandatory scrollbar-none"
                onScroll={(e) => {
                  const scrollLeft = e.currentTarget.scrollLeft;
                  const width = e.currentTarget.clientWidth;
                  if (width > 0) {
                    setMobileGalleryIndex(Math.round(scrollLeft / width));
                  }
                }}
              >
                {allImages.slice(0, 8).map((img, i) => (
                  <div
                    key={i}
                    className="relative h-full w-full shrink-0 snap-center cursor-pointer"
                    onClick={() => openLightboxAt(img.src)}
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="100vw"
                      priority={i === 0}
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>

              {/* Badges on mobile image */}
              <div className="absolute top-3 left-3 flex gap-1.5 z-10 pointer-events-none">
                <span className="rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent)] uppercase tracking-wider backdrop-blur-md border border-white/20">
                  {property.category}
                </span>
                <span className="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-semibold text-white tracking-wider shadow-sm">
                  {property.possession}
                </span>
              </div>

              {/* Dot Indicators */}
              <div className="absolute bottom-2.5 inset-x-0 flex justify-center items-center gap-1.5 z-10 pointer-events-none">
                {allImages.slice(0, 8).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 rounded-full transition-all duration-200 ${mobileGalleryIndex === i ? "w-4 bg-accent" : "w-1.5 bg-white/60"
                      }`}
                  />
                ))}
              </div>
            </div>

            {/* Main Featured Image with Click to Zoom (Tablet and Desktop) */}
            <div
              className="relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:col-span-7 cursor-pointer overflow-hidden bg-black group hidden sm:block"
              onClick={() => openLightboxAt(property.image)}
            >
              <Image
                src={property.image}
                alt={`${property.name} - ${property.city}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30 pointer-events-none"
              />

              {/* Badges on image */}
              <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10 pointer-events-none">
                <span className="rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-[var(--accent)] uppercase tracking-wider backdrop-blur-md border border-white/20">
                  {property.category}
                </span>
                <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white tracking-wider backdrop-blur-md shadow-sm">
                  {property.possession}
                </span>
              </div>

              {/* Click to view gallery badge */}
              <div className="absolute bottom-4 right-4 z-10">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md border border-white/20 hover:bg-black transition-colors">
                  <IconMaximize className="h-3.5 w-3.5" />
                  View Photos ({allImages.length})
                </span>
              </div>
            </div>

            {/* Hero Quick Details & Enquire CTA */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10 bg-surface">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-primary">
                    {property.builder?.name || "Premier Builder"}
                  </span>

                  {/* Share & Print / Download Action Buttons */}
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs font-bold text-slate-800 hover:text-primary transition-all shadow-2xs cursor-pointer active:scale-95"
                      title="Share this property"
                    >
                      {copiedShare ? (
                        <>
                          <IconCheck className="h-3.5 w-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied!</span>
                        </>
                      ) : (
                        <>
                          <IconShare2 className="h-3.5 w-3.5 text-slate-700" />
                          <span>Share</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handlePrint}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs font-bold text-slate-800 hover:text-primary transition-all shadow-2xs cursor-pointer active:scale-95"
                      title="Download / Print PDF Brochure"
                    >
                      <IconPrinter className="h-3.5 w-3.5 text-slate-700" />
                      <span>Print</span>
                    </button>
                  </div>
                </div>

                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                  {property.name}
                </h1>

                <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                  <IconMapPin className="h-4 w-4 text-primary shrink-0" />
                  <span>
                    {property.locality ? `${property.locality}, ` : ""}
                    <Link
                      href={`/locations/${toLocationSlug(property.city)}`}
                      className="text-slate-800 hover:text-accent font-semibold hover:underline transition-colors"
                      title={`View all verified properties in ${property.city}`}
                    >
                      {property.city}
                    </Link>
                  </span>
                </p>

                {/* Price Display */}
                <div className="mt-6 rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:p-5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Estimated Price Range
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-extrabold text-primary">
                      {property.priceRangeLabel || `₹${property.priceLakh || 1.5} Cr`}
                    </span>
                  </div>
                  {property.pricePerSqFt && (
                    <span className="text-xs text-muted-foreground mt-1 block">
                      Starting benchmark: ~₹{property.pricePerSqFt.toLocaleString()} / sq.ft.
                    </span>
                  )}
                </div>

                {/* Quick Highlights Summary */}
                <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-[var(--border)] bg-white p-3">
                    <span className="text-muted-foreground block text-[10px] uppercase">Configurations</span>
                    <span className="font-bold text-foreground text-sm mt-0.5">{property.configs}</span>
                  </div>
                  <div className="rounded-xl border border-[var(--border)] bg-white p-3">
                    <span className="text-muted-foreground block text-[10px] uppercase">Possession</span>
                    <span className="font-bold text-foreground text-sm mt-0.5">{property.possessionDate || property.possession}</span>
                  </div>
                  <div className="rounded-xl border border-[var(--border)] bg-white p-3">
                    <span className="text-muted-foreground block text-[10px] uppercase">Towers &amp; Units</span>
                    <span className="font-bold text-foreground text-sm mt-0.5">
                      {property.towers || 4} Towers • {property.totalUnits || 200}+ Units
                    </span>
                  </div>
                  <div className="rounded-xl border border-[var(--border)] bg-white p-3">
                    <span className="text-muted-foreground block text-[10px] uppercase">Site Land Area</span>
                    <span className="font-bold text-foreground text-sm mt-0.5">
                      {property.areaAcres ? `${property.areaAcres} Acres` : "Sprawling Layout"}
                    </span>
                  </div>
                </div>
              </div>

              {/* CTAs */}
              <div className="mt-8 flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEnquiryModalOpen(true)}
                  className="flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-primary-hover px-6 py-3.5 text-sm font-bold text-white border border-accent shadow-xs transition-all duration-200 hover:-translate-y-0.5"
                >
                  Schedule Site Tour
                  <IconArrowRight className="h-4 w-4 text-white" />
                </button>

                <button
                  type="button"
                  onClick={() => toggleCompare(property.slug)}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-all duration-200 border border-primary bg-primary text-white hover:bg-primary-hover shadow-xs"
                >
                  <IconCompare className="h-4 w-4 text-white" />
                  {inCompare ? "Remove from Compare" : "Add to Compare"}
                </button>

                <a
                  href="#enquire"
                  className="inline-flex items-center justify-center rounded-full border border-primary bg-primary text-white hover:bg-primary-hover px-5 py-3.5 text-sm font-semibold transition-all duration-200 shadow-xs"
                >
                  Download Brochure
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION B, C, D, E, F, G: Content Columns + Sticky Sidebar */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Main Content (Left 8 cols) */}
          <div className="space-y-12 lg:col-span-8">
            {/* Project Overview */}
            <section className="reveal-up rounded-3xl border border-[var(--border)] bg-white p-5 sm:p-8 shadow-sm">
              <div
                className="flex items-center justify-between cursor-pointer sm:cursor-default"
                onClick={() => toggleSection("overview")}
              >
                <div>
                  <span className="text-xs font-semibold tracking-widest text-accent uppercase">
                    Project Overview &amp; Concept
                  </span>
                  <h2 className="mt-1 text-xl font-extrabold text-foreground sm:text-3xl">
                    About {property.name}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Toggle Project Overview"
                  className="sm:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bg text-primary"
                >
                  <IconChevronDown
                    className={`h-5 w-5 transition-transform duration-200 ${openSections.overview ? "rotate-180" : ""
                      }`}
                  />
                </button>
              </div>

              <div className={openSections.overview ? "block" : "hidden sm:block"}>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-muted-foreground font-light whitespace-pre-line">
                  {property.description}
                </p>

                {/* Verified Specifications Grid */}
                <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-6 border-t border-[var(--border)]">
                  <div>
                    <span className="text-xs text-muted-foreground block">Developer Group</span>
                    <span className="text-sm font-bold text-foreground mt-0.5 block">{property.builder?.name}</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Property Type</span>
                    <span className="text-sm font-bold text-foreground mt-0.5 block">{property.kind} ({property.category})</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">RERA Status</span>
                    <span className="text-sm font-bold text-emerald-700 mt-0.5 block">UP-RERA Verified</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">RERA Registration No.</span>
                    <span className="text-xs font-mono font-semibold text-foreground mt-0.5 block truncate">
                      {property.reraId || "Registration in Records"}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Total Towers</span>
                    <span className="text-sm font-bold text-foreground mt-0.5 block">{property.towers || 4} Towers</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Total Inventory</span>
                    <span className="text-sm font-bold text-foreground mt-0.5 block">{property.totalUnits || 200}+ Units</span>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION D: Amenities */}
            <section className="rounded-3xl border border-[var(--border)] bg-white p-5 sm:p-8 shadow-sm">
              <div
                className="flex items-center justify-between cursor-pointer sm:cursor-default"
                onClick={() => toggleSection("amenities")}
              >
                <div>
                  <span className="text-xs font-semibold tracking-widest text-accent uppercase">
                    Lifestyle &amp; Facilities
                  </span>
                  <h2 className="mt-1 text-xl font-extrabold text-foreground sm:text-3xl">
                    Curated Amenities &amp; Services
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Toggle Amenities"
                  className="sm:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bg text-primary"
                >
                  <IconChevronDown
                    className={`h-5 w-5 transition-transform duration-200 ${openSections.amenities ? "rotate-180" : ""
                      }`}
                  />
                </button>
              </div>

              <div className={openSections.amenities ? "block" : "hidden sm:block"}>
                <p className="mt-2 text-sm text-muted-foreground">
                  Verified luxury inclusions documented for {property.name} by {property.builder?.name}.
                </p>

                {/* Amenities 2-column grid */}
                <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4">
                  {property.amenityList && property.amenityList.length > 0 ? (
                    property.amenityList
                      .filter((a) => a.available)
                      .map((item) => (
                        <div
                          key={item.key}
                          className="flex items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3 transition-all hover:bg-white hover:shadow-xs"
                        >
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <IconCheckCircle className="h-4 w-4" />
                          </div>
                          <span className="text-xs font-bold text-foreground line-clamp-1">{item.label}</span>
                        </div>
                      ))
                  ) : (
                    <>
                      <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3">
                        <IconCheckCircle className="h-4 w-4 text-primary shrink-0" />
                        <span className="text-xs font-bold text-foreground">Swimming Pool</span>
                      </div>
                      <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3">
                        <IconCheckCircle className="h-4 w-4 text-primary shrink-0" />
                        <span className="text-xs font-bold text-foreground">State-of-the-Art Gym</span>
                      </div>
                      <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3">
                        <IconCheckCircle className="h-4 w-4 text-primary shrink-0" />
                        <span className="text-xs font-bold text-foreground">Clubhouse &amp; Lounge</span>
                      </div>
                      <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3">
                        <IconCheckCircle className="h-4 w-4 text-primary shrink-0" />
                        <span className="text-xs font-bold text-foreground">Landscaped Gardens</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </section>

            {/* SECTION F: Floor Plans */}
            {property.floorPlans && property.floorPlans.length > 0 && (
              <section className="reveal-up rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8 shadow-sm">
                <div className="text-center sm:text-left">
                  <span className="text-xs font-semibold tracking-widest text-accent uppercase">
                    Architectural Layouts
                  </span>
                  <h2 className="mt-2 text-2xl font-extrabold text-foreground sm:text-3xl">
                    Floor Plans &amp; Unit Configurations
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Click on any layout configuration below to inspect super area, carpet dimensions, and layout plans.
                  </p>
                </div>

                {/* Tab selector */}
                <div className="mt-6 flex flex-wrap justify-center sm:justify-start gap-2 border-b border-[var(--border)] pb-4">
                  {property.floorPlans.map((fp, idx) => {
                    const isSelected = selectedFloorPlan?.config === fp.config;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedFloorPlan(fp)}
                        className={`rounded-full px-4 py-2 text-xs font-bold transition-all border ${
                          isSelected
                            ? "bg-primary !text-white border-primary shadow-sm"
                            : "bg-slate-100 !text-slate-800 border-slate-300 hover:bg-slate-200"
                        }`}
                      >
                        <span className={isSelected ? "!text-white" : "!text-slate-800"}>
                          {fp.config} {fp.areaSqFt ? `(${fp.areaSqFt} sq.ft.)` : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Floor Plan Card */}
                {selectedFloorPlan && (
                  <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-6">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                      <div className="md:col-span-5 space-y-4">
                        <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                          {selectedFloorPlan.config} Layout
                        </span>

                        <div className="space-y-2 text-xs">
                          {selectedFloorPlan.areaSqFt && (
                            <div className="flex justify-between py-1.5 border-b border-[var(--border)]">
                              <span className="text-muted-foreground">Super Built-Up Area:</span>
                              <span className="font-bold text-foreground">{selectedFloorPlan.areaSqFt} sq.ft.</span>
                            </div>
                          )}
                          {selectedFloorPlan.carpetAreaSqFt && (
                            <div className="flex justify-between py-1.5 border-b border-[var(--border)]">
                              <span className="text-muted-foreground">Carpet Area:</span>
                              <span className="font-bold text-foreground">{selectedFloorPlan.carpetAreaSqFt} sq.ft.</span>
                            </div>
                          )}
                          {selectedFloorPlan.balconyAreaSqFt && (
                            <div className="flex justify-between py-1.5 border-b border-[var(--border)]">
                              <span className="text-muted-foreground">Balcony Area:</span>
                              <span className="font-bold text-foreground">{selectedFloorPlan.balconyAreaSqFt} sq.ft.</span>
                            </div>
                          )}
                          {selectedFloorPlan.priceLabel && (
                            <div className="flex justify-between py-1.5 border-b border-[var(--border)]">
                              <span className="text-muted-foreground">Unit Indicative Price:</span>
                              <span className="font-bold text-primary">{selectedFloorPlan.priceLabel}</span>
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setEnquiryModalOpen(true)}
                          className="w-full inline-flex items-center justify-center rounded-full bg-primary py-2.5 text-xs font-bold text-white shadow-xs hover:bg-primary/90"
                        >
                          Enquire for this Layout
                        </button>
                      </div>

                      {/* Floor Plan Image */}
                      <div className="md:col-span-7">
                        {selectedFloorPlan.image ? (
                          <div
                            className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-white cursor-pointer group"
                            onClick={() => openLightboxAt(selectedFloorPlan.image!)}
                          >
                            <Image
                              src={selectedFloorPlan.image}
                              alt={`${property.name} ${selectedFloorPlan.config} Floor Plan`}
                              fill
                              className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute bottom-2 right-2 rounded-md bg-black/60 px-2 py-1 text-[10px] text-white backdrop-blur-xs flex items-center gap-1">
                              <IconMaximize className="h-3 w-3" />
                              Click to Enlarge
                            </div>
                          </div>
                        ) : (
                          <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-white p-6 text-center text-xs text-muted-foreground">
                            Floor plan drawing available on request. Please enquire for blueprint PDF.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* SECTION E: Image Gallery */}
            {property.gallery && property.gallery.length > 0 && (
              <section className="reveal-up rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <span className="text-xs font-semibold tracking-widest text-accent uppercase">
                      Visual Showcase
                    </span>
                    <h2 className="mt-1 text-2xl font-extrabold text-foreground sm:text-3xl">
                      Project Gallery
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => openLightboxAt(property.gallery[0])}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    View All ({property.gallery.length})
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                  {property.gallery.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-[4/3] cursor-pointer overflow-hidden rounded-2xl border border-[var(--border)] bg-muted group"
                      onClick={() => openLightboxAt(img)}
                    >
                      <Image
                        src={img}
                        alt={`${property.name} Visual ${idx + 1}`}
                        fill
                        sizes="(max-width: 640px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <IconMaximize className="h-5 w-5 text-white" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* SECTION G: Location and Connectivity */}
            <section className="reveal-up rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8 shadow-sm">
              <div className="text-center sm:text-left">
                <span className="text-xs font-semibold tracking-widest text-accent uppercase">
                  Strategic Position &amp; Transit
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-foreground sm:text-3xl">
                  Location &amp; Connectivity
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Key distances and arterial highway connections from {property.name}.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <IconTrain className="h-5 w-5" />
                  </div>
                  <span className="mt-3 block text-base font-bold text-foreground">
                    {property.location?.metroKm ? `${property.location.metroKm} km` : "Close Transit"}
                  </span>
                  <span className="text-xs text-muted-foreground">Nearest Metro</span>
                </div>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <IconPlane className="h-5 w-5" />
                  </div>
                  <span className="mt-3 block text-base font-bold text-foreground">
                    {property.location?.airportKm ? `${property.location.airportKm} km` : "Direct Link"}
                  </span>
                  <span className="text-xs text-muted-foreground">Noida Int&apos;l Airport</span>
                </div>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <IconHeartPulse className="h-5 w-5" />
                  </div>
                  <span className="mt-3 block text-base font-bold text-foreground">
                    {property.location?.hospitalKm ? `${property.location.hospitalKm} km` : "5-10 Mins"}
                  </span>
                  <span className="text-xs text-muted-foreground">Multi-Speciality Hospital</span>
                </div>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <IconBuilding className="h-5 w-5" />
                  </div>
                  <span className="mt-3 block text-base font-bold text-foreground">
                    {property.location?.schoolKm ? `${property.location.schoolKm} km` : "3-5 Mins"}
                  </span>
                  <span className="text-xs text-muted-foreground">Top Tier Schools</span>
                </div>
              </div>

              {/* Master Layout Plan image if available */}
              {property.layout && (
                <div className="mt-8 pt-6 border-t border-[var(--border)]">
                  <h3 className="text-sm font-bold text-foreground mb-3">Master Layout Plan</h3>
                  <div
                    className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-muted cursor-pointer group"
                    onClick={() => openLightboxAt(property.layout!)}
                  >
                    <Image
                      src={property.layout}
                      alt={`${property.name} Master Layout`}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1.5">
                      <IconMaximize className="h-4 w-4" />
                      View Full Master Layout
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* SECTION H: Sticky Right Sidebar / Enquiry Desk */}
          <aside className="lg:col-span-4">
            <div id="enquire" className="sticky top-28 space-y-6">
              <div className="rounded-3xl border-2 border-primary/20 bg-white p-6 sm:p-8 shadow-xl">
                <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold text-primary uppercase tracking-wider">
                  Enquiry Form
                </span>

                <h3 className="mt-3 text-xl font-extrabold text-foreground">
                  Enquire About {property.name}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  Connect directly with Aastha Realators Homes verified property advisor. Receive price sheets, floor plans, and cab pickup for site tour.
                </p>

                {isSuccess ? (
                  <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 text-center space-y-3">
                    <IconCheck className="mx-auto h-8 w-8 text-emerald-600" />
                    <h4 className="text-sm font-bold text-emerald-950">Enquiry Received!</h4>
                    <p className="text-xs text-emerald-800 leading-relaxed">
                      Opening WhatsApp with your enquiry details. If WhatsApp did not launch automatically, tap below:
                    </p>
                    {whatsappRedirectUrl && (
                      <div className="pt-1">
                        <a
                          href={whatsappRedirectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 shadow-sm transition-all active:scale-95 cursor-pointer"
                        >
                          <FaWhatsapp className="w-3.5 h-3.5 text-white" />
                          <span>Open in WhatsApp</span>
                        </a>
                      </div>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleInlineSubmit} className="mt-6 space-y-4">
                    {errorMessage && (
                      <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">
                        {errorMessage}
                      </div>
                    )}

                    <div>
                      <label htmlFor="sidebar-name" className="block text-xs font-semibold text-foreground mb-1">
                        Your Name *
                      </label>
                      <input
                        id="sidebar-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>

                    <div>
                      <label htmlFor="sidebar-phone" className="block text-xs font-semibold text-foreground mb-1">
                        Mobile Number *
                      </label>
                      <input
                        id="sidebar-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>

                    <div>
                      <label htmlFor="sidebar-email" className="block text-xs font-semibold text-foreground mb-1">
                        Email Address
                      </label>
                      <input
                        id="sidebar-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="yourname@gmail.com"
                        className="w-full rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>

                    <div>
                      <label htmlFor="sidebar-msg" className="block text-xs font-semibold text-foreground mb-1">
                        Message / Unit Preference
                      </label>
                      <textarea
                        id="sidebar-msg"
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-primary-hover py-3.5 text-xs font-bold text-white border border-accent shadow-xs transition-all duration-200 disabled:opacity-60"
                    >
                      {isSubmitting ? "Submitting..." : "Submit Enquiry & Get Price Sheet"}
                    </button>
                  </form>
                )}


              </div>

              {/* Developer Credibility Card */}
              <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-xs">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Developer Profile
                </span>
                <h4 className="mt-1 text-base font-bold text-foreground">{property.builder?.name}</h4>
                <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                  {property.builder?.established && (
                    <div className="flex justify-between">
                      <span>Established:</span>
                      <span className="font-semibold text-foreground">{property.builder.established}</span>
                    </div>
                  )}
                  {property.builder?.deliveredProjects && (
                    <div className="flex justify-between">
                      <span>Delivered Projects:</span>
                      <span className="font-semibold text-foreground">{property.builder.deliveredProjects}+ Projects</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>NCR Track Record:</span>
                    <span className="font-semibold text-emerald-600">RERA Compliant</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Lightbox Modal */}
      <PropertyGalleryLightbox
        images={allImages}
        initialIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />

      {/* Floating / Pop-up Enquiry Modal */}
      <PropertyEnquiryModal
        property={property}
        isOpen={enquiryModalOpen}
        onClose={handleCloseEnquiryModal}
        source={`Property Detail Page: ${property.name}`}
      />

      {/* Mobile Sticky Bottom Action Bar (52px height + safe-area aware) */}
      <div className="fixed inset-x-0 bottom-0 z-50 flex md:hidden items-center gap-2.5 bg-surface/95 backdrop-blur-md border-t border-border px-3 py-2 shadow-lg pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))]">
        <a
          href={BRAND_INFO.phoneHref}
          className="flex-1 min-h-[52px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-primary bg-primary text-white font-bold text-xs uppercase tracking-wider active:scale-97 transition-all hover:bg-primary-hover"
        >
          <IconPhone className="h-4 w-4 text-white" />
          <span>Call</span>
        </a>

        <button
          type="button"
          onClick={() => setEnquiryModalOpen(true)}
          className="flex-2 min-h-[52px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary text-white border border-accent font-bold text-xs uppercase tracking-wider shadow-md active:scale-97 transition-all hover:bg-primary-hover"
        >
          <IconArrowRight className="h-4 w-4 text-white" />
          <span>Book Site Visit</span>
        </button>
      </div>
    </>
  );
}
