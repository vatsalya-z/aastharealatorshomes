"use client";

import { useState } from "react";
import { FiCheckCircle, FiPhone, FiClock, FiShield } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa6";

interface BlogEnquiryFormProps {
  defaultLocation?: string;
  articleTitle?: string;
  className?: string;
}

export function BlogEnquiryForm({
  defaultLocation = "Greater Noida West",
  articleTitle = "Real Estate Consultation",
  className = "",
}: BlogEnquiryFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState(defaultLocation);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [whatsappRedirectUrl, setWhatsappRedirectUrl] = useState<string | null>(null);

  const LOCATIONS = [
    "Greater Noida West",
    "Noida Expressway",
    "Greater Noida East",
    "Yamuna Expressway",
    "Ghaziabad (NH-24 / Wave City)",
    "General NCR Advisory",
  ];

  const validatePhone = (phoneNumber: string) => {
    const cleaned = phoneNumber.replace(/\D/g, "");
    return /^[6-9]\d{9}$/.test(cleaned);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!name.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (!validatePhone(cleanPhone)) {
      setErrorMessage("Please enter a valid 10-digit Indian mobile number (e.g. 9812345678).");
      return;
    }

    setIsSubmitting(true);

    // Format rich WhatsApp message with all filled details
    const lines = [
      `New Blog Reader Inquiry — Aastha Realators Homes`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `👤 Name: ${name.trim()}`,
      `📞 Phone: ${cleanPhone}`,
      email.trim() ? `📧 Email: ${email.trim()}` : null,
      `📍 Preferred Corridor: ${location}`,
      `📖 Article / Guide: ${articleTitle}`,
      message.trim() ? `💬 Requirement / Query: ${message.trim()}` : null,
      `━━━━━━━━━━━━━━━━━━━━`,
      `Please share the latest verified price list, floor plans & unit availability.`,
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
          email: email.trim() || null,
          preferredLocation: location,
          enquiryType: "BLOG_INQUIRY",
          message: message.trim() || `Inquiry from blog reader regarding: "${articleTitle}". Preferred Location: ${location}`,
          source: "blog_sidebar",
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to submit enquiry. Please try again.");
      }

      setIsSuccess(true);
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");

      // Automatically launch WhatsApp with pre-filled message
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
      const msg = err instanceof Error ? err.message : "Failed to submit inquiry. Please try again or call us.";
      setErrorMessage(msg);
      setIsSuccess(true);
      setTimeout(() => {
        window.location.href = whatsappUrl;
      }, 400);
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hello Aastha Realators! I am reading the "${articleTitle}" guide. Please share the latest verified price list, floor plans, and available units for ${defaultLocation}.`
  );

  return (
    <div className={`rounded-2xl border border-slate-200/90 bg-white shadow-lg overflow-hidden ${className}`}>
      {/* Header Banner */}
      <div className="bg-linear-to-br from-[#0B1726] via-[#0F2A4A] to-[#163A63] p-5 sm:p-6 text-white relative overflow-hidden">
        <div className="hero-circle-1 !w-32 !h-32 -top-10 -right-10 opacity-30 pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/20 border border-accent/40 text-accent text-[11px] font-bold tracking-wide uppercase mb-3">
            <FiShield className="w-3.5 h-3.5" />
            <span>Verified Advisory Desk</span>
          </div>
          <h3 className="font-extrabold text-lg sm:text-xl text-white leading-snug">
            Request {defaultLocation} Price Sheet & Brochure
          </h3>
          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
            Get official developer rates, verified unit availability, and free cab site visit scheduling.
          </p>

          <div className="mt-3.5 pt-3 border-t border-white/10 flex items-center gap-2 text-[11px] text-accent font-semibold">
            <FiClock className="w-3.5 h-3.5" />
            <span>Average callback response: &lt; 15 minutes</span>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {isSuccess ? (
          <div className="py-6 text-center space-y-3.5">
            <div className="w-12 h-12 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-xs">
              <FiCheckCircle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-base text-slate-900">
                Inquiry Received Successfully!
              </h4>
              <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed mt-1">
                Opening WhatsApp with your inquiry details. If WhatsApp did not launch automatically, tap below:
              </p>
            </div>

            {whatsappRedirectUrl && (
              <div className="pt-1">
                <a
                  href={whatsappRedirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 shadow-sm transition-all active:scale-95 cursor-pointer"
                >
                  <FaWhatsapp className="w-4 h-4 text-white" />
                  <span>Open in WhatsApp</span>
                </a>
              </div>
            )}

            <div>
              <button
                type="button"
                onClick={() => setIsSuccess(false)}
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline cursor-pointer"
              >
                Submit another query
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-xl text-xs font-medium bg-red-500/10 text-red-600 border border-red-500/20">
                {errorMessage}
              </div>
            )}

            {/* Name */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Amit Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-accent focus:bg-white transition"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                WhatsApp / Mobile Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 text-xs font-bold">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder="9876543210"
                  className="w-full pl-12 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-accent focus:bg-white transition"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Email Address <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="amit@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-accent focus:bg-white transition"
              />
            </div>

            {/* Corridor Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Interested Corridor
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-accent focus:bg-white transition cursor-pointer"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            {/* Requirements */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Preferred Configuration / Budget <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g. 3 BHK in Sector 12, budget 1.8 - 2.5 Cr..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-accent focus:bg-white transition resize-none"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-5 rounded-xl font-bold text-sm text-white bg-primary hover:bg-primary-hover active:scale-98 transition-all duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <span>Submitting Request...</span>
              ) : (
                <>
                  <FiPhone className="w-4 h-4 text-white" />
                  <span className="text-white">Get Instant Callback & Brochure</span>
                </>
              )}
            </button>

            {/* WhatsApp Quick Chat */}
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink mx-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">or</span>
              <div className="flex-grow border-t border-slate-200"></div>
            </div>

            <a
              href={`https://wa.me/919999999999?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <FaWhatsapp className="w-4 h-4 text-white" />
              <span className="text-white">Chat on WhatsApp Instantly</span>
            </a>

            <p className="text-[11px] text-center text-slate-500 pt-1 leading-normal">
              🔒 100% Privacy. Zero Brokerage. Only verified RERA project consultants.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
