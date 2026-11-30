"use client";

import { useState } from "react";
import {
  IconArrowRight,
  IconCheckCircle,
  IconClock,
  IconExternalLink,
  IconMail,
  IconMapPin,
  IconPhone,
  IconWhatsAppColor,
} from "@/components/Icons";
import { BRAND_INFO, FEATURED_PROPERTIES } from "@/data/homepage";
import { FaWhatsapp } from "react-icons/fa6";

interface VisitUsSectionProps {
  id?: string;
  badge?: string;
  title?: string;
  subtitle?: string;
  className?: string;
}

export function VisitUsSection({
  id = "contact",
  badge = "VISIT US & CONSULTATION",
  title = "Visit Our Advisory Hubs & Connect Directly",
  subtitle = "Schedule a complimentary on-site tour, meet our RERA-registered advisors, or get instant project brochures and verified price sheets.",
  className = "",
}: VisitUsSectionProps) {
  const [activeStep, setActiveStep] = useState<1 | 2>(1);
  const [selectedProperty, setSelectedProperty] = useState(
    FEATURED_PROPERTIES[0]?.name || "Godrej Tropical Isle"
  );
  const [visitDate, setVisitDate] = useState("2026-11-28");
  const [timeSlot, setTimeSlot] = useState("Morning (10:00 AM – 1:00 PM)");
  const [config, setConfig] = useState("3 BHK Luxury");
  const [visitors, setVisitors] = useState("2 Adults");
  const [cabNeeded, setCabNeeded] = useState("Yes, Arrange Pick & Drop");

  // Step 2 Fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [whatsappRedirectUrl, setWhatsappRedirectUrl] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeStep === 1) {
      setActiveStep(2);
      return;
    }

    if (!fullName.trim() || !phone.trim()) {
      return;
    }

    // Format rich WhatsApp message with all information filled
    const lines = [
      `New Site Visit & Consultation Request — Aastha Realators Homes`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `👤 Name: ${fullName.trim()}`,
      `📞 Phone: ${phone.trim()}`,
      `🏢 Selected Project: ${selectedProperty}`,
      `📐 Configuration: ${config}`,
      `📅 Preferred Date: ${visitDate}`,
      `⏰ Time Slot: ${timeSlot}`,
      `👥 Visitors: ${visitors}`,
      `🚗 Cab Pick & Drop: ${cabNeeded}`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `Please confirm my site visit booking and arrange complimentary cab assistance.`,
    ].join("\n");

    const whatsappUrl = `https://wa.me/919891321123?text=${encodeURIComponent(lines)}`;
    setWhatsappRedirectUrl(whatsappUrl);
    setSubmitted(true);

    // Save lead to backend
    fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: fullName.trim(),
        phone: phone.trim(),
        message: `Site visit request for ${selectedProperty} (${config}) on ${visitDate} at ${timeSlot}. Visitors: ${visitors}. Cab: ${cabNeeded}.`,
        propertyName: selectedProperty,
        source: "visit_us_section",
      }),
    }).catch(() => {});

    // Redirect automatically to WhatsApp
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
  };

  const whatsappHref = `https://wa.me/919891321123?text=${encodeURIComponent(
    `Hello Aastha Realators Homes, I would like to schedule an in-person site visit / consultation for ${selectedProperty}.`
  )}`;

  const directionsHref =
    "https://maps.google.com/?q=Sector+62+Noida+Uttar+Pradesh";

  return (
    <section
      id={id}
      aria-label="Direct Coordinates and Consultation Inquiry"
      className={`ca-reveal border-t border-border bg-bg py-16 sm:py-20 lg:py-24 ${className}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="reveal-up inline-block rounded-full border border-primary/20 bg-primary/10 px-4 py-1 text-xs font-semibold tracking-widest text-primary uppercase">
            {badge}
          </span>
          <div className="gold-accent-line reveal" aria-hidden="true" />
          <h2 className="reveal-up mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl" data-delay="100">
            {title}
          </h2>
          <p className="reveal-up mt-4 text-base text-muted-foreground sm:text-lg" data-delay="180">
            {subtitle}
          </p>
        </div>

        {/* Dual Card Container: Dark Contact Card (Left) + Light Inquiry Card (Right) */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* LEFT CARD: DIRECT COORDINATES (Dark Theme) */}
          <div className="reveal-left flex flex-col justify-between rounded-3xl border border-border bg-primary p-6 text-white shadow-xs sm:p-8 lg:col-span-5">
            <div>
              {/* Header */}
              <div className="border-b border-white/10 pb-5">
                <p className="text-[11px] font-bold tracking-[0.22em] text-accent uppercase">
                  Direct Coordinates
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white">
                  Contact Information
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-white/75 sm:text-sm">
                  Direct assistance for project inventory, site visits, floor plans &amp; tailored NCR advisory.
                </p>
              </div>

              {/* Rows */}
              <div className="mt-6 space-y-3.5">
                {/* Phone */}
                <div className="group rounded-2xl border border-white/10 bg-white/[0.05] p-4 transition-all duration-200 hover:border-accent/40 hover:bg-white/[0.08]">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/20 text-accent">
                      <IconPhone className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold tracking-wider text-white/60 uppercase">
                        Call Direct Advisory
                      </p>
                      <a
                        href={BRAND_INFO.phoneHref}
                        className="mt-0.5 block text-base font-bold text-white transition-colors hover:text-accent"
                      >
                        {BRAND_INFO.phone}
                      </a>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-white/65">
                        <IconClock className="h-3.5 w-3.5 text-accent" />
                        Daily assistance · 9:30 AM – 7:30 PM (Mon – Sun)
                      </p>
                    </div>
                  </div>
                </div>

                {/* Email */}
                <div className="group rounded-2xl border border-white/10 bg-white/[0.05] p-4 transition-all duration-200 hover:border-accent/40 hover:bg-white/[0.08]">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/20 text-accent">
                      <IconMail className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold tracking-wider text-white/60 uppercase">
                        Email Us
                      </p>
                      <a
                        href={BRAND_INFO.emailHref}
                        className="mt-0.5 block break-all text-sm font-bold text-white transition-colors hover:text-accent sm:text-base"
                      >
                        {BRAND_INFO.email}
                      </a>
                      <p className="mt-1 text-xs text-white/65">
                        Responses within 2 hours
                      </p>
                    </div>
                  </div>
                </div>

                {/* Visit Us */}
                <div className="group rounded-2xl border border-white/10 bg-white/[0.05] p-4 transition-all duration-200 hover:border-accent/40 hover:bg-white/[0.08]">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/20 text-accent">
                      <IconMapPin className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold tracking-wider text-white/60 uppercase">
                        Visit Us
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-white leading-snug">
                        Sector 62, Noida, Uttar Pradesh, India — 201309
                      </p>
                      <p className="mt-1 text-xs text-white/65">
                        Branch Hub: Techzone 4, Greater Noida West
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions: DIRECTIONS & WHATSAPP */}
            <div className="mt-8 grid grid-cols-2 gap-3.5 pt-4">
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/15 px-4 py-3 text-xs font-semibold tracking-wider text-white uppercase backdrop-blur-sm shadow-sm transition-all duration-200 hover:bg-white/25 hover:border-white/40 active:scale-95"
              >
                <IconExternalLink className="h-4 w-4" aria-hidden="true" />
                Directions
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-emerald-600/30 text-white border border-emerald-500/40 px-4 py-3 text-xs font-semibold tracking-wider uppercase shadow-xs transition-all duration-200 active:scale-95 cursor-pointer"
              >
                <IconWhatsAppColor className="h-6 w-6 shrink-0" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* RIGHT CARD: DIRECT RESERVATION / CONSULTATION DESK (Light Card matching Reference) */}
          <div className="reveal-right flex flex-col justify-between rounded-3xl border border-border bg-surface p-6 text-foreground shadow-xs sm:p-8 lg:col-span-7">
            <div>
              {/* Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-5">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.22em] text-accent uppercase">
                    ✦ Direct Consultation Desk
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-foreground">
                    Site Visit &amp; Inquiry
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                    Direct developer rate quotes with complimentary on-site itinerary &amp; cab assistance.
                  </p>
                </div>

                <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-bold tracking-wider text-primary uppercase">
                  Free Site Visit
                </span>
              </div>

              {/* Step Navigation Pill Bar */}
              <div className="mt-6 flex rounded-2xl bg-bg p-1.5 border border-border">
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className={`flex-1 rounded-xl py-2.5 text-xs font-bold tracking-wide transition-all cursor-pointer ${
                    activeStep === 1
                      ? "bg-primary text-white shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  style={activeStep === 1 ? { backgroundColor: "#0F2A4A", color: "#FFFFFF" } : {}}
                >
                  <span className={`mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${
                    activeStep === 1 ? "bg-white/20 text-white" : "bg-primary/20 text-primary"
                  }`}>
                    1
                  </span>
                  <span style={activeStep === 1 ? { color: "#FFFFFF" } : {}}>Visit &amp; Property</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className={`flex-1 rounded-xl py-2.5 text-xs font-bold tracking-wide transition-all cursor-pointer ${
                    activeStep === 2
                      ? "bg-primary text-white shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  style={activeStep === 2 ? { backgroundColor: "#0F2A4A", color: "#FFFFFF" } : {}}
                >
                  <span className={`mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${
                    activeStep === 2 ? "bg-white/20 text-white" : "bg-primary/20 text-primary"
                  }`}>
                    2
                  </span>
                  <span style={activeStep === 2 ? { color: "#FFFFFF" } : {}}>Buyer Details</span>
                </button>
              </div>

              {/* Form Content */}
              {submitted ? (
                <div className="my-10 rounded-2xl border border-primary/20 bg-primary/5 p-8 text-center space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md">
                    <IconCheckCircle className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-foreground">
                      Consultation Request Confirmed!
                    </h4>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
                      Thank you, <strong>{fullName || "Homebuyer"}</strong>. Opening WhatsApp with all your site visit itinerary details. If WhatsApp did not open automatically, please click below:
                    </p>
                  </div>

                  {whatsappRedirectUrl && (
                    <div className="pt-2">
                      <a
                        href={whatsappRedirectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-6 py-3 shadow-md transition-all active:scale-95 cursor-pointer"
                      >
                        <FaWhatsapp className="w-4 h-4 text-white" />
                        <span>Open in WhatsApp</span>
                      </a>
                    </div>
                  )}

                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setActiveStep(1);
                      }}
                      className="mt-2 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover cursor-pointer"
                    >
                      Schedule Another Consultation
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  {activeStep === 1 ? (
                    <>
                      {/* Dates Row */}
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-foreground/80">
                            Preferred Visit Date *
                          </label>
                          <input
                            type="date"
                            value={visitDate}
                            onChange={(e) => setVisitDate(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-foreground/80">
                            Preferred Time Slot *
                          </label>
                          <select
                            value={timeSlot}
                            onChange={(e) => setTimeSlot(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                          >
                            <option>Morning (10:00 AM – 1:00 PM)</option>
                            <option>Afternoon (1:00 PM – 4:00 PM)</option>
                            <option>Evening (4:00 PM – 7:00 PM)</option>
                          </select>
                        </div>
                      </div>

                      {/* Property Selection */}
                      <div>
                        <label className="block text-xs font-semibold text-foreground/80">
                          Preferred Property / Project *
                        </label>
                        <select
                          value={selectedProperty}
                          onChange={(e) => setSelectedProperty(e.target.value)}
                          className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                        >
                          {FEATURED_PROPERTIES.map((p) => (
                            <option key={p.id} value={p.name}>
                              {p.name} — {p.sector} ({p.corridor})
                            </option>
                          ))}
                          <option value="All Corridors Advisory">
                            General NCR Investment Portfolio Advisory
                          </option>
                        </select>
                      </div>

                      {/* Configuration & Adults */}
                      <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                          <label className="block text-xs font-semibold text-foreground/80">
                            Configuration
                          </label>
                          <select
                            value={config}
                            onChange={(e) => setConfig(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm font-medium text-foreground transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                          >
                            <option>2 BHK Luxury</option>
                            <option>3 BHK Premium</option>
                            <option>4 BHK Luxury Suite</option>
                            <option>Penthouse / Duplex</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-foreground/80">
                            Visitors Count
                          </label>
                          <select
                            value={visitors}
                            onChange={(e) => setVisitors(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm font-medium text-foreground transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                          >
                            <option>1 Adult</option>
                            <option>2 Adults</option>
                            <option>3+ Family Members</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-foreground/80">
                            Free Cab Assistance
                          </label>
                          <select
                            value={cabNeeded}
                            onChange={(e) => setCabNeeded(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm font-medium text-foreground transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                          >
                            <option>Yes, Pick &amp; Drop</option>
                            <option>No, Self Conveyance</option>
                          </select>
                        </div>
                      </div>

                      {/* Primary Button */}
                      <div className="pt-3">
                        <button
                          type="submit"
                          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-white border border-accent px-6 py-3.5 text-sm font-bold shadow-xs transition-all duration-200 hover:bg-primary-hover hover:-translate-y-0.5 active:scale-[0.99] cursor-pointer"
                          style={{ backgroundColor: "#0F2A4A", color: "#FFFFFF" }}
                        >
                          <span style={{ color: "#FFFFFF" }}>Continue to Buyer Details</span>
                          <IconArrowRight className="h-4 w-4 text-white" style={{ color: "#FFFFFF" }} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Step 2: Buyer Details */}
                      <div>
                        <label className="block text-xs font-semibold text-foreground/80">
                          Your Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Sudershan Singh"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-foreground/80">
                          Mobile Number (WhatsApp verified) *
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="+91 9891 XXX XXX"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                        />
                      </div>

                      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs text-foreground/80">
                        <p className="font-semibold text-primary">
                          Selected Consultation Summary:
                        </p>
                        <p className="mt-1">
                          Project: <strong>{selectedProperty}</strong> ({config})
                        </p>
                        <p>
                          Date: <strong>{visitDate}</strong> ({timeSlot}) · {visitors} · Cab: {cabNeeded}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-3 pt-3">
                        <button
                          type="button"
                          onClick={() => setActiveStep(1)}
                          className="min-h-12 rounded-full border border-primary bg-primary text-white px-6 py-3 text-sm font-bold transition-colors hover:bg-primary-hover cursor-pointer"
                          style={{ backgroundColor: "#0F2A4A", color: "#FFFFFF" }}
                        >
                          <span style={{ color: "#FFFFFF" }}>← Back</span>
                        </button>
                        <button
                          type="submit"
                          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary text-white border border-accent px-6 py-3.5 text-sm font-bold shadow-xs transition-all duration-200 hover:bg-primary-hover hover:-translate-y-0.5 active:scale-[0.99] cursor-pointer"
                          style={{ backgroundColor: "#0F2A4A", color: "#FFFFFF" }}
                        >
                          <span style={{ color: "#FFFFFF" }}>Confirm Free Site Tour &amp; Price Sheet</span>
                          <IconArrowRight className="h-4 w-4 text-white" style={{ color: "#FFFFFF" }} />
                        </button>
                      </div>
                    </>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
