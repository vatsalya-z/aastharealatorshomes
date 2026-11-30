"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Property } from "@/types/property";
import { IconCheck, IconPhone, IconX } from "@/components/Icons";
import { FaWhatsapp } from "react-icons/fa6";
import { BRAND_INFO } from "@/data/homepage";

interface PropertyEnquiryModalProps {
  property: Property | null;
  isOpen: boolean;
  onClose: () => void;
  customTitle?: string;
  customSubtitle?: string;
  initialMessage?: string;
}

export function PropertyEnquiryModal({
  property,
  isOpen,
  onClose,
  customTitle,
  customSubtitle,
  initialMessage,
}: PropertyEnquiryModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [userMessage, setUserMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [whatsappRedirectUrl, setWhatsappRedirectUrl] = useState<string | null>(null);

  const effectiveMessage =
    userMessage !== null
      ? userMessage
      : initialMessage ||
        (property
          ? `I am interested in ${property.name} (${property.city}). Please share the official brochure and current inventory.`
          : "");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setErrorMessage("Please enter both your name and phone number.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    // Prepare structured WhatsApp text with all filled information
    const lines = [
      `*New Property Enquiry — Aastha Realators Homes*`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `👤 *Name:* ${name.trim()}`,
      `📞 *Phone:* ${phone.trim()}`,
      email.trim() ? `📧 *Email:* ${email.trim()}` : null,
      property ? `🏢 *Property:* ${property.name}` : null,
      property?.locality ? `📍 *Location:* ${property.locality}, ${property.city}` : null,
      property?.priceRangeLabel ? `💰 *Price:* ${property.priceRangeLabel}` : null,
      property?.configs ? `📐 *Configurations:* ${property.configs}` : null,
      property?.builder?.name ? `🏗️ *Builder:* ${property.builder.name}` : null,
      property?.reraId ? `🛡️ *UP-RERA No:* ${property.reraId}` : null,
      customTitle ? `🎯 *Subject:* ${customTitle}` : null,
      effectiveMessage ? `💬 *Requirement / Query:* ${effectiveMessage}` : null,
      `━━━━━━━━━━━━━━━━━━━━`,
      `Please connect with me and share verified brochures, price sheets & availability.`,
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
          message: effectiveMessage,
          propertySlug: property?.slug,
          propertyName: property?.name,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Submission failed");
      }

      setIsSuccess(true);
      setName("");
      setPhone("");
      setEmail("");
      setUserMessage(null);

      // Automatic redirect to WhatsApp with full details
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
      const msg = err instanceof Error ? err.message : "Submission error";
      setErrorMessage(msg);
      // Still show success and allow immediate WhatsApp redirect
      setIsSuccess(true);
      setTimeout(() => {
        window.location.href = whatsappUrl;
      }, 400);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="m-0 sm:m-auto fixed bottom-0 inset-x-0 sm:inset-auto w-full max-w-none sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-border bg-surface p-0 shadow-lg backdrop:bg-primary/65 backdrop:backdrop-blur-sm animate-sheetSlideUp sm:animate-none overflow-y-auto max-h-[90dvh]"
    >
      <div className="relative p-5 sm:p-8">
        {/* Mobile Drag Handle */}
        <div className="bottom-sheet-handle block sm:hidden" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white hover:bg-primary-hover active:scale-95"
          aria-label="Close modal"
        >
          <IconX className="h-5 w-5 text-white" />
        </button>

        {property && (
          <div className="mb-5 flex items-center gap-3 border-b border-border pb-4 pr-8">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border">
              <Image
                src={property.image || "/images/properties/default-prop.jpg"}
                alt={property.name}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-primary uppercase tracking-wider">
                {property.builder?.name}
              </span>
              <h3 className="text-base font-bold text-text line-clamp-1">{property.name}</h3>
              <p className="text-xs text-muted">{property.city} • {property.priceRangeLabel}</p>
            </div>
          </div>
        )}

        <div className="mb-6">
          <h2 className="text-xl font-extrabold text-text">
            {customTitle || "Schedule VIP Advisory & Site Tour"}
          </h2>
          <p className="mt-1 text-xs text-muted">
            {customSubtitle || "Connect directly with an Aastha Realators certified RERA property advisor. No spam guarantee."}
          </p>
        </div>

        {isSuccess ? (
          <div className="rounded-2xl border border-best-text/30 bg-best-bg p-6 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md">
              <IconCheck className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900">Enquiry Submitted Successfully!</h4>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
                Opening WhatsApp with all your enquiry details. If WhatsApp did not launch automatically, tap the button below:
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
                onClick={onClose}
                className="mt-2 inline-flex rounded-full bg-primary px-6 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary-hover cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <div className="rounded-xl border border-bad-text/30 bg-bad-bg p-3 text-xs text-bad-text">
                {errorMessage}
              </div>
            )}

            <div>
              <label htmlFor="enq-name" className="block text-xs font-semibold text-text mb-1">
                Full Name <span className="text-bad-text">*</span>
              </label>
              <input
                id="enq-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="enq-phone" className="block text-xs font-semibold text-text mb-1">
                  Phone Number <span className="text-bad-text">*</span>
                </label>
                <input
                  id="enq-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              <div>
                <label htmlFor="enq-email" className="block text-xs font-semibold text-text mb-1">
                  Email Address
                </label>
                <input
                  id="enq-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rahul@example.com"
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="enq-msg" className="block text-xs font-semibold text-text mb-1">
                Your Requirement / Query
              </label>
              <textarea
                id="enq-msg"
                rows={3}
                value={effectiveMessage}
                onChange={(e) => setUserMessage(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 resize-none"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-primary-hover py-3.5 text-sm font-bold text-white border border-accent shadow-xs transition-all duration-200 disabled:opacity-60"
              >
                {isSubmitting ? "Submitting Request..." : "Request Call Back & Brochure"}
              </button>
            </div>

            <div className="text-center pt-1">
              <a
                href={BRAND_INFO.phoneHref}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-accent"
              >
                <IconPhone className="h-3.5 w-3.5" />
                Or call our desk directly: {BRAND_INFO.phone}
              </a>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
