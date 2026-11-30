"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Property } from "@/types/property";
import {
  IconX,
  IconCheck,
  IconShieldCheck,
  IconWhatsApp,
} from "@/components/Icons";
import { recordEvent } from "@/lib/tracking";

export interface DelayedEnquiryPopupProps {
  property?: Property | null;
  selectedProperties?: Property[];
  isOpen?: boolean;
  onClose?: () => void;
  autoDelayMs?: number; // e.g. 10000 for 10-second delay
  storageKey?: string; // key for sessionStorage dismissal
  source?: string;
  customTitle?: string;
  customSubtitle?: string;
  initialMessage?: string;
}

export function DelayedEnquiryPopup({
  property,
  selectedProperties,
  isOpen: controlledIsOpen,
  onClose,
  autoDelayMs = 10000,
  source,
  customTitle,
  customSubtitle,
  initialMessage,
}: DelayedEnquiryPopupProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    phone?: string;
    email?: string;
  }>({});

  const isControlled = controlledIsOpen !== undefined;
  const isModalVisible = isControlled ? controlledIsOpen : internalOpen;

  // Handle 10-Second Automatic Delayed Timer
  useEffect(() => {
    if (!autoDelayMs || autoDelayMs <= 0) return;
    if (isDismissed) return;

    const timer = setTimeout(() => {
      setInternalOpen(true);
    }, autoDelayMs);

    // Cancel timer if component unmounts or user navigates away before delay
    return () => clearTimeout(timer);
  }, [autoDelayMs, isDismissed]);

  // Handle Close & Dismissal
  const handleClose = useCallback(() => {
    setInternalOpen(false);
    setIsDismissed(true);
    onClose?.();
  }, [onClose]);

  // Prevent background body scrolling when modal is open
  useEffect(() => {
    if (isModalVisible) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isModalVisible]);

  // Close on Escape Key
  useEffect(() => {
    if (!isModalVisible) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalVisible, handleClose]);

  // Derive Image to Display
  const modalImage =
    property?.image ||
    (selectedProperties && selectedProperties[0]?.image) ||
    "/images/about-hero.png";

  // Derive Property Name & Display Text
  const interestedProjectName =
    property?.name ||
    (selectedProperties && selectedProperties.length > 0
      ? selectedProperties.map((p) => p.name).join(" vs ")
      : "Delhi NCR Residential Developments");

  // Track popup open event in CRM analytics
  useEffect(() => {
    if (isModalVisible) {
      recordEvent("popup_open", {
        propertyId: property?.slug || (selectedProperties && selectedProperties[0]?.slug) || null,
        propertyName: interestedProjectName || null,
      });
    }
  }, [isModalVisible, property?.slug, selectedProperties, interestedProjectName]);

  const locationSubtitle =
    property?.locality
      ? `${property.locality}, ${property.city}`
      : property?.city
      ? property.city
      : selectedProperties && selectedProperties.length > 0
      ? `Comparing ${selectedProperties.length} Shortlisted Projects`
      : "Noida • Greater Noida • Yamuna Expressway";

  // Validation
  const validateForm = () => {
    const errors: { name?: string; phone?: string; email?: string } = {};

    if (!name.trim()) {
      errors.name = "Please enter your full name.";
    } else if (name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters long.";
    }

    const cleanPhone = phone.replace(/[\s\-\(\)\+]/g, "");
    const indianPhoneRegex = /^(?:91)?[6-9]\d{9}$/;
    if (!phone.trim()) {
      errors.phone = "Please enter your mobile phone number.";
    } else if (!indianPhoneRegex.test(cleanPhone)) {
      errors.phone = "Please enter a valid 10-digit Indian mobile number.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      errors.email = "Please enter your email address.";
    } else if (!emailRegex.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    const effectiveMessage =
      message.trim() ||
      initialMessage ||
      `I am interested in scheduling a site visit, receiving the official brochure, price sheet, and floor plans for ${interestedProjectName}.`;

    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          message: effectiveMessage,
          propertySlug: property?.slug || (selectedProperties?.map((p) => p.slug).join(",") || "compare"),
          propertyName: interestedProjectName,
          interestedProject: interestedProjectName,
          source: source || (property ? `Property Page: ${property.name}` : "Compare Page Delayed Enquiry"),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Submission failed. Please try again.");
      }

      setIsSuccess(true);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong while submitting. Please call our helpline."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isModalVisible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Enquiry Form Modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-6 bg-black/80 backdrop-blur-sm transition-opacity duration-300 animate-fadeIn"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] sm:max-h-[88vh] flex flex-col md:flex-row rounded-2xl sm:rounded-3xl bg-white border border-[var(--border)] overflow-hidden shadow-2xl transition-all duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* CLOSE BUTTON (X) */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer shadow-xs"
          title="Close (Esc)"
          aria-label="Close Enquiry Modal"
        >
          <IconX className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        {/* LEFT COLUMN: HIGH-QUALITY IMAGE & BRAND OVERLAY */}
        <div className="w-full md:w-5/12 relative min-h-[140px] sm:min-h-[180px] md:min-h-full bg-slate-900 overflow-hidden shrink-0">
          <Image
            src={modalImage}
            alt={interestedProjectName}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 420px"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20" />

          {/* Top Badge */}
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 px-3 py-1 text-[10px] sm:text-[11px] font-bold text-accent uppercase tracking-wider">
              <IconShieldCheck className="h-3.5 w-3.5 text-accent" />
              UP-RERA Verified Advisory
            </span>
          </div>

          {/* Bottom Overlay Info */}
          <div className="absolute bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-5 z-10 text-white">
            {property?.builder?.name && (
              <span className="text-[10px] sm:text-xs font-bold text-accent uppercase tracking-wider block mb-0.5">
                {property.builder.name}
              </span>
            )}
            <h4 className="text-sm sm:text-lg md:text-xl font-extrabold text-white leading-tight line-clamp-2">
              {interestedProjectName}
            </h4>
            <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5 line-clamp-1">
              {locationSubtitle}
            </p>

            {/* Price Badge if available */}
            {property?.priceRangeLabel && (
              <div className="mt-2 inline-block rounded-full bg-white/20 backdrop-blur-xs px-2.5 py-0.5 text-xs font-bold text-white border border-white/20">
                {property.priceRangeLabel}
              </div>
            )}

            {/* Desktop Trust Bullet Points */}
            <ul className="hidden md:flex flex-col gap-1 mt-3 pt-3 border-t border-white/20 text-[11px] text-slate-200">
              <li className="flex items-center gap-1.5">
                <IconCheck className="h-3 w-3 text-emerald-400 shrink-0" />
                <span>Direct Developer Allotment &amp; Pricing</span>
              </li>
              <li className="flex items-center gap-1.5">
                <IconCheck className="h-3 w-3 text-emerald-400 shrink-0" />
                <span>Zero Brokerage Charged to Buyers</span>
              </li>
              <li className="flex items-center gap-1.5">
                <IconCheck className="h-3 w-3 text-emerald-400 shrink-0" />
                <span>Free Chauffeur-Driven Site Tours</span>
              </li>
            </ul>
          </div>
        </div>

        {/* RIGHT COLUMN: ENQUIRY FORM / SUCCESS MESSAGE */}
        <div className="w-full md:w-7/12 flex flex-col p-4 sm:p-6 md:p-8 overflow-y-auto bg-white">
          {isSuccess ? (
            /* SUCCESS STATE */
            <div className="my-auto flex flex-col items-center justify-center text-center py-6 sm:py-8">
              <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-4 animate-scaleUp">
                <IconCheck className="h-8 w-8 text-emerald-600" />
              </div>

              <span className="text-xs font-bold text-accent uppercase tracking-wider">
                Request Registered
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                Thank You, {name}!
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 max-w-sm leading-relaxed">
                Your enquiry for <span className="font-bold text-slate-800">{interestedProjectName}</span> has been received. Our senior property advisor will contact you within 15 minutes.
              </p>

              <div className="mt-6 flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs">
                <a
                  href={`https://wa.me/919891321123?text=${encodeURIComponent(
                    `Hi Aastha Realators, I just submitted an enquiry for ${interestedProjectName} on your website. My name is ${name}. Please share brochures and available inventory.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] hover:bg-[#20ba59] py-2.5 px-4 text-xs font-bold text-white shadow-xs transition-all cursor-pointer"
                >
                  <IconWhatsApp className="h-4 w-4" />
                  <span>Connect on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full inline-flex items-center justify-center rounded-full border border-slate-300 bg-slate-100 hover:bg-slate-200 py-2.5 px-4 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            </div>
          ) : (
            /* FORM STATE */
            <div className="flex flex-col h-full justify-between">
              <div>
                {/* Header */}
                <div className="pr-8 mb-4 sm:mb-5">
                  <span className="inline-block text-[10px] sm:text-[11px] font-bold text-accent uppercase tracking-wider mb-1">
                    Priority Advisory Desk
                  </span>
                  <h3 className="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
                    {customTitle || (property ? `Enquire About ${property.name}` : "Request Priority Comparison Assistance")}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {customSubtitle || "Receive official price sheets, sanctioned floor plans, and schedule a private site visit."}
                  </p>
                </div>

                {/* Error Banner */}
                {errorMessage && (
                  <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                    {errorMessage}
                  </div>
                )}

                {/* Form Fields */}
                <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-3.5" noValidate>
                  {/* Field 1: Full Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (fieldErrors.name) {
                          setFieldErrors((prev) => ({ ...prev, name: undefined }));
                        }
                      }}
                      placeholder="e.g. Rahul Sharma"
                      className={`w-full rounded-xl border px-3.5 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                        fieldErrors.name
                          ? "border-rose-300 focus:ring-rose-200 bg-rose-50/30"
                          : "border-slate-300 focus:border-primary focus:ring-primary/20 bg-slate-50/50"
                      }`}
                      required
                    />
                    {fieldErrors.name && (
                      <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.name}</p>
                    )}
                  </div>

                  {/* Field 2 & 3: Mobile Number & Email Address Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Mobile Number */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Mobile Number <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 select-none">
                          +91
                        </span>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (fieldErrors.phone) {
                              setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                            }
                          }}
                          placeholder="98765 43210"
                          maxLength={14}
                          className={`w-full rounded-xl border pl-11 pr-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                            fieldErrors.phone
                              ? "border-rose-300 focus:ring-rose-200 bg-rose-50/30"
                              : "border-slate-300 focus:border-primary focus:ring-primary/20 bg-slate-50/50"
                          }`}
                          required
                        />
                      </div>
                      {fieldErrors.phone && (
                        <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.phone}</p>
                      )}
                    </div>

                    {/* Email Address */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (fieldErrors.email) {
                            setFieldErrors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
                        placeholder="name@example.com"
                        className={`w-full rounded-xl border px-3.5 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                          fieldErrors.email
                            ? "border-rose-300 focus:ring-rose-200 bg-rose-50/30"
                            : "border-slate-300 focus:border-primary focus:ring-primary/20 bg-slate-50/50"
                        }`}
                        required
                      />
                      {fieldErrors.email && (
                        <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.email}</p>
                      )}
                    </div>
                  </div>

                  {/* Field 4: Interested Property (Automatically Populated) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Interested Property / Project
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={interestedProjectName}
                        readOnly
                        className="w-full rounded-xl border border-slate-200 bg-slate-100/80 px-3.5 py-2 text-xs font-semibold text-slate-700 select-all cursor-default"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                        Auto-Selected
                      </span>
                    </div>
                  </div>

                  {/* Field 5: Message (Optional) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Message / Requirement <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <textarea
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="e.g. Interested in 3 BHK floor plans and pricing options."
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-primary-hover disabled:opacity-70 text-white font-extrabold py-2.5 sm:py-3 px-6 text-xs sm:text-sm shadow-md transition-all cursor-pointer active:scale-98"
                    >
                      {isSubmitting ? (
                        <>
                          <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <span>Submit Enquiry</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Trust Footer */}
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                <span>🔒 100% Privacy Assured</span>
                <span>•</span>
                <span>Zero Spam Guarantee</span>
                <span>•</span>
                <span>Direct Developer Info</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
