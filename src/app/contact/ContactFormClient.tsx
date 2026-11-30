"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Property } from "@/types/property";
import rawProperties from "@/data/all_properties.json";
import { trackEvent } from "@/components/seo/AnalyticsTracker";
import {
  IconArrowRight,
  IconCheck,
  IconCheckCircle,
  IconPhone,
  IconShieldCheck,
  IconWhatsAppColor,
} from "@/components/Icons";

const ALL_PROPERTIES = rawProperties as unknown as Property[];

const ENQUIRY_TYPES = [
  "Buying a Property",
  "Selling a Property",
  "Property Investment",
  "Project Information",
  "Site Visit Request",
  "General Enquiry",
];

const LOCATIONS = [
  "Greater Noida East",
  "Greater Noida West",
  "Noida Expressway",
  "Yamuna Expressway",
  "Ghaziabad",
  "Any Prime NCR Corridor",
];

const BUDGET_RANGES = [
  "Below ₹1 Crore",
  "₹1.00 Cr – ₹2.50 Cr",
  "₹2.50 Cr – ₹5.00 Cr",
  "₹5.00 Cr – ₹10.00 Cr",
  "₹10.00 Cr+ (Ultra Luxury / Penthouses)",
];

export function ContactFormClient() {
  const searchParams = useSearchParams();

  const initialProject = searchParams.get("project") || searchParams.get("property") || "";

  // Form State
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [enquiryType, setEnquiryType] = useState(
    initialProject ? "Project Information" : ENQUIRY_TYPES[0]
  );
  const [interestedProject, setInterestedProject] = useState(initialProject);
  const [preferredLocation, setPreferredLocation] = useState(LOCATIONS[0]);
  const [budgetRange, setBudgetRange] = useState(BUDGET_RANGES[1]);
  const [message, setMessage] = useState("");

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [whatsappRedirectUrl, setWhatsappRedirectUrl] = useState<string | null>(null);

  useEffect(() => {
    const proj = searchParams.get("project") || searchParams.get("property") || "";
    if (proj && proj !== interestedProject) {
      setTimeout(() => {
        setInterestedProject(proj);
        setEnquiryType("Project Information");
      }, 0);
    }
  }, [searchParams, interestedProject]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    // 1. Validation
    if (!name.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    const cleanPhone = phone.replace(/[\s\-\(\)\+]/g, "");
    const indianPhoneRegex = /^(?:91)?[6-9]\d{9}$/;
    if (!indianPhoneRegex.test(cleanPhone)) {
      setErrorMessage("Please enter a valid 10-digit Indian mobile number (e.g. 9891321123).");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (!message.trim()) {
      setErrorMessage("Please enter your message or property requirement.");
      return;
    }

    setIsSubmitting(true);

    // Format comprehensive WhatsApp message
    const lines = [
      `*New Contact Enquiry — Aastha Realators Homes*`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `👤 *Name:* ${name.trim()}`,
      `📞 *Phone:* ${cleanPhone}`,
      `📧 *Email:* ${email.trim()}`,
      `📋 *Enquiry Type:* ${enquiryType}`,
      `📍 *Preferred Corridor:* ${preferredLocation}`,
      `💰 *Budget Range:* ${budgetRange}`,
      interestedProject ? `🏢 *Interested Project:* ${interestedProject}` : null,
      `💬 *Requirement / Query:* ${message.trim()}`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `Please connect with me and share verified details & price sheets.`,
    ].filter(Boolean).join("\n");

    const whatsappUrl = `https://wa.me/919891321123?text=${encodeURIComponent(lines)}`;
    setWhatsappRedirectUrl(whatsappUrl);

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: cleanPhone,
          email: email.trim(),
          enquiryType,
          interestedProject,
          preferredLocation,
          budgetRange,
          message: message.trim(),
          source: "Aastha Realators Homes Official Contact Page",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Submission failed. Please try again.");
      }

      setIsSuccess(true);
      trackEvent("generate_lead", "Conversion", enquiryType);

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

      // Reset form
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Error submitting enquiry.");
      // Still show success state and allow immediate WhatsApp redirect
      setIsSuccess(true);
      setTimeout(() => {
        window.location.href = whatsappUrl;
      }, 400);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
      {/* LEFT COLUMN: Why Reach Out & Direct Advisory Guarantees (5 cols) */}
      <div className="flex flex-col justify-between rounded-3xl border border-border bg-primary p-8 text-white shadow-xs lg:col-span-5 text-center lg:text-left">
        <div>
          <span className="text-[11px] font-bold tracking-[0.22em] text-[var(--accent)] uppercase">
            Personalized Property Advisory
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            How Can We Assist Your Real Estate Goals?
          </h2>
          <p className="mt-3 text-xs sm:text-sm leading-relaxed text-white/80 font-light">
            Whether you are evaluating capital appreciation along the Yamuna Expressway, purchasing a luxury family residence in Noida, or seeking verified resale inventory, our RERA-registered consultants provide end-to-end guidance.
          </p>

          <div className="mt-8 space-y-4 text-left">
            <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                <IconShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">100% UP-RERA Verified</h3>
                <p className="mt-0.5 text-xs text-white/70">
                  Every project in our portfolio is cross-verified against official UP-RERA filings, land titles, and builder delivery records.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                <IconCheckCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Direct Developer Pricing</h3>
                <p className="mt-0.5 text-xs text-white/70">
                  Zero hidden broker charges for new launches. Transparent price sheets and exclusive developer pre-launch discounts.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                <IconPhone className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Complimentary Cab Assistance</h3>
                <p className="mt-0.5 text-xs text-white/70">
                  We organize hassle-free pick and drop for family site tours across all major Noida and Greater Noida developments.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15">
          <p className="text-xs text-white/75 mb-3 font-medium">Need immediate response?</p>
          <a
            href={`https://wa.me/919891321123?text=${encodeURIComponent("Hello Aastha Realators Homes, I would like to consult on properties.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 hover:bg-emerald-500 text-white hover:text-white py-3.5 px-6 text-sm font-bold transition-all duration-200 hover:shadow-lg hover:shadow-emerald-500/25 active:scale-95 group cursor-pointer"
          >
            <IconWhatsAppColor className="h-5 w-5 shrink-0 transition-transform group-hover:scale-110" />
            <span>Connect via WhatsApp Live</span>
          </a>
        </div>
      </div>

      {/* RIGHT COLUMN: Comprehensive Contact & Enquiry Form (7 cols) */}
      <div className="rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-10 shadow-xs lg:col-span-7">
        <div className="border-b border-[var(--border)] pb-5 mb-6 text-center sm:text-left">
          <span className="text-xs font-bold tracking-widest text-primary uppercase">
            Direct Enquiry Desk
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-foreground sm:text-3xl">
            Send an Advisory Enquiry
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground">
            Fill out your details below and a dedicated Aastha Realators property consultant will reach out with verified documents.
          </p>
        </div>

        {isSuccess ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-8 text-center animate-in fade-in duration-300 space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md">
              <IconCheck className="h-7 w-7" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-emerald-950">
                Enquiry Submitted Successfully!
              </h3>
              <p className="mt-2 text-sm text-emerald-800 leading-relaxed max-w-md mx-auto">
                Opening WhatsApp with all your enquiry details. If WhatsApp did not open automatically, tap the button below:
              </p>
            </div>

            {whatsappRedirectUrl && (
              <div className="pt-2">
                <a
                  href={whatsappRedirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-7 py-3.5 shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  <IconWhatsAppColor className="w-5 h-5 shrink-0" />
                  <span>Open in WhatsApp</span>
                </a>
              </div>
            )}

            <div>
              <button
                type="button"
                onClick={() => setIsSuccess(false)}
                className="mt-2 inline-flex rounded-full bg-slate-900 px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Submit Another Enquiry
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {errorMessage && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
                {errorMessage}
              </div>
            )}

            {/* Personal Information Group */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-bold text-foreground mb-1.5">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Vikas Sharma"
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              <div>
                <label htmlFor="contact-phone" className="block text-xs font-bold text-foreground mb-1.5">
                  Phone Number <span className="text-rose-500">*</span>
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98913 21123"
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-email" className="block text-xs font-bold text-foreground mb-1.5">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vikas@example.com"
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              <div>
                <label htmlFor="contact-enquiry-type" className="block text-xs font-bold text-foreground mb-1.5">
                  Enquiry Type <span className="text-rose-500">*</span>
                </label>
                <select
                  id="contact-enquiry-type"
                  value={enquiryType}
                  onChange={(e) => setEnquiryType(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                >
                  {ENQUIRY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Property Specifics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="contact-project" className="block text-xs font-bold text-foreground mb-1.5">
                  Interested Project (Optional)
                </label>
                <select
                  id="contact-project"
                  value={interestedProject}
                  onChange={(e) => setInterestedProject(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-xs text-foreground focus:border-accent focus:outline-none"
                >
                  <option value="">Select a Project (Optional)</option>
                  {ALL_PROPERTIES.map((p) => (
                    <option key={p.slug} value={p.name}>
                      {p.name} ({p.city})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="contact-location" className="block text-xs font-bold text-foreground mb-1.5">
                  Preferred Location
                </label>
                <select
                  id="contact-location"
                  value={preferredLocation}
                  onChange={(e) => setPreferredLocation(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-xs text-foreground focus:border-accent focus:outline-none"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="contact-budget" className="block text-xs font-bold text-foreground mb-1.5">
                  Budget Range
                </label>
                <select
                  id="contact-budget"
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-xs text-foreground focus:border-accent focus:outline-none"
                >
                  {BUDGET_RANGES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Message Area */}
            <div>
              <label htmlFor="contact-message" className="block text-xs font-bold text-foreground mb-1.5">
                Message / Property Requirements <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your requirements (e.g. 3 BHK in Noida Expressway, ready to move or possession within 2 years, budget ₹2.5 Cr)..."
                className="w-full rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 resize-none"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-primary/90 py-4 text-sm font-bold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-60"
              >
                {isSubmitting ? "Submitting Your Enquiry..." : "Send Enquiry"}
                <IconArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
