"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { EnquiryRecord, EnquiryStatus } from "@/lib/admin/types";
import {
  IconCheck,
  IconChevronLeft,
  IconMail,
  IconMapPin,
  IconX,
} from "@/components/Icons";
import { FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import {
  LEAD_STATUS_OPTIONS,
  formatLeadDate,
  getLeadStatusBadgeClass,
  getTelHref,
  getWhatsAppHref,
} from "./leadUtils";

interface LeadDetailSheetProps {
  enquiry: EnquiryRecord | null;
  onClose: () => void;
  onEnquiryUpdated?: (updated: EnquiryRecord) => void;
  onNotify?: (type: "success" | "error", message: string) => void;
  showManageLink?: boolean;
}

export function LeadDetailSheet(props: LeadDetailSheetProps) {
  if (!props.enquiry) return null;
  return <LeadDetailSheetContent key={props.enquiry.id} {...props} enquiry={props.enquiry} />;
}

function LeadDetailSheetContent({
  enquiry,
  onClose,
  onEnquiryUpdated,
  onNotify,
  showManageLink = false,
}: Omit<LeadDetailSheetProps, "enquiry"> & { enquiry: EnquiryRecord }) {
  const [newNoteText, setNewNoteText] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [localFeedback, setLocalFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const notify = (type: "success" | "error", text: string) => {
    setLocalFeedback({ type, text });
    onNotify?.(type, text);
    setTimeout(() => setLocalFeedback(null), 2800);
  };

  const handleUpdateStatus = async (newStatus: EnquiryStatus) => {
    if (isUpdatingStatus || enquiry.status === newStatus) return;
    try {
      setIsUpdatingStatus(true);
      const res = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: enquiry.id, status: newStatus }),
      });
      if (!res.ok) throw new Error("Status update failed");
      const data = await res.json();
      onEnquiryUpdated?.(data.enquiry);
      notify("success", `Status updated to ${newStatus}`);
    } catch {
      notify("error", "Unable to update status. Please try again.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim() || isSavingNote) return;
    try {
      setIsSavingNote(true);
      const res = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: enquiry.id,
          newNote: newNoteText.trim(),
        }),
      });
      if (!res.ok) throw new Error("Failed to save note");
      const data = await res.json();
      onEnquiryUpdated?.(data.enquiry);
      setNewNoteText("");
      notify("success", "Follow-up note saved.");
    } catch {
      notify("error", "Failed to save note. Please try again.");
    } finally {
      setIsSavingNote(false);
    }
  };

  const propertyLabel =
    enquiry.propertyName ||
    enquiry.interestedProject ||
    enquiry.propertySlug ||
    "General Portfolio Enquiry";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-detail-sheet-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full h-full md:max-w-md bg-white shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Top Header (Mobile Full-Screen Back + Desktop Close) */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-3.5 sm:px-5 py-3 flex items-center justify-between gap-2 safe-top">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Go back to lead list"
              className="md:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              <IconChevronLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F2A4A] block">
                Lead Details
              </span>
              <h3
                id="lead-detail-sheet-title"
                className="text-base sm:text-lg font-extrabold text-slate-900 truncate"
              >
                {enquiry.name}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-block px-2.5 py-1 rounded-full text-xs border ${getLeadStatusBadgeClass(
                enquiry.status
              )}`}
            >
              {enquiry.status}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close lead details"
              className="hidden md:flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              <IconX className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-[#F4F6F9]/60">
          {localFeedback && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-xl border p-3 text-sm font-bold flex items-center gap-2 ${
                localFeedback.type === "success"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-rose-50 border-rose-200 text-rose-800"
              }`}
            >
              <IconCheck className="h-4 w-4 shrink-0" />
              <span>{localFeedback.text}</span>
            </div>
          )}

          {/* Contact & Timestamp Summary */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-2xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase block">
                  Phone Number
                </span>
                <a
                  href={getTelHref(enquiry.phone)}
                  className="text-base font-extrabold text-[#0F2A4A] hover:underline inline-flex items-center gap-1.5 mt-0.5"
                >
                  <FaPhoneAlt className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{enquiry.phone}</span>
                </a>
              </div>
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase block">
                  Email
                </span>
                {enquiry.email ? (
                  <a
                    href={`mailto:${enquiry.email}`}
                    className="text-sm font-semibold text-slate-800 hover:underline inline-flex items-center gap-1.5 mt-0.5 break-all"
                  >
                    <IconMail className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                    <span>{enquiry.email}</span>
                  </a>
                ) : (
                  <p className="text-sm font-medium text-slate-400 mt-0.5">Not provided</p>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs sm:text-sm">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase block">
                  Source Page
                </span>
                <span className="font-semibold text-slate-800 block mt-0.5">
                  {enquiry.source || "Website"}
                </span>
              </div>
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase block">
                  Enquiry Type
                </span>
                <span className="font-semibold text-slate-800 block mt-0.5">
                  {enquiry.enquiryType || "General"}
                </span>
              </div>
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase block">
                  Received On
                </span>
                <span className="font-semibold text-slate-800 block mt-0.5">
                  {formatLeadDate(enquiry.createdAt, true)}
                </span>
              </div>
              {enquiry.assignedAdmin && (
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase block">
                    Assigned To
                  </span>
                  <span className="font-semibold text-slate-800 block mt-0.5">
                    {enquiry.assignedAdmin}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Interested Property & Message */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-2xs">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase block">
                Interested Property / Location
              </span>
              <p className="font-extrabold text-slate-900 text-base mt-0.5 flex items-start gap-1.5">
                <IconMapPin className="h-4 w-4 text-[#D4A017] shrink-0 mt-1" />
                <span>{propertyLabel}</span>
              </p>
              {(enquiry.propertyLocation || enquiry.propertyPrice) && (
                <p className="text-xs text-slate-500 font-medium mt-0.5 pl-5">
                  {[enquiry.propertyLocation, enquiry.propertyPrice].filter(Boolean).join(" • ")}
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-500 uppercase block mb-1.5">
                Customer Message
              </span>
              <p className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 font-medium leading-relaxed">
                {enquiry.message || "No message entered."}
              </p>
            </div>
          </div>

          {/* Update Lead Status */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5 shadow-2xs">
            <label
              htmlFor="lead-detail-status-select"
              className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider"
            >
              Update Lead Status
            </label>
            <div className="grid grid-cols-2 gap-2">
              {LEAD_STATUS_OPTIONS.map((st) => {
                const isSelected = enquiry.status === st;
                return (
                  <button
                    key={st}
                    type="button"
                    disabled={isUpdatingStatus}
                    onClick={() => handleUpdateStatus(st)}
                    className={`min-h-[44px] rounded-xl py-2 px-3 text-xs sm:text-sm font-bold transition-colors border text-center cursor-pointer ${
                      isSelected
                        ? "bg-[#0F2A4A] text-white border-[#0F2A4A] shadow-xs"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Follow-up & Internal Notes */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                Follow-up &amp; Notes ({enquiry.notes?.length || 0})
              </h4>
              <span className="text-xs text-slate-400">Team only</span>
            </div>

            <form onSubmit={handleAddNote} className="space-y-2.5">
              <label htmlFor="lead-note-input" className="sr-only">
                Add follow-up note
              </label>
              <textarea
                id="lead-note-input"
                rows={3}
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Add follow-up update, site visit time, or customer feedback..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-base md:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
              />
              <button
                type="submit"
                disabled={!newNoteText.trim() || isSavingNote}
                className="w-full min-h-[44px] rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white py-2.5 px-4 text-sm font-bold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isSavingNote ? "Saving Note..." : "+ Save Follow-up Note"}
              </button>
            </form>

            <div className="space-y-2 max-h-56 overflow-y-auto admin-chart-scroll pr-1">
              {!enquiry.notes || enquiry.notes.length === 0 ? (
                <p className="text-xs sm:text-sm text-slate-400 text-center py-3 italic">
                  No follow-up notes added yet.
                </p>
              ) : (
                enquiry.notes.map((note) => (
                  <div
                    key={note.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm space-y-1"
                  >
                    <p className="text-slate-800 font-medium leading-snug">{note.text}</p>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{note.admin}</span>
                      <span>{formatLeadDate(note.createdAt, true)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {showManageLink && (
            <Link
              href="/admin/enquiries"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0F2A4A] text-sm font-bold flex items-center justify-center shadow-2xs"
            >
              Open Full Leads Desk &rarr;
            </Link>
          )}
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="sticky bottom-0 z-10 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 safe-bottom flex items-center gap-2.5">
          <a
            href={getTelHref(enquiry.phone)}
            aria-label={`Call ${enquiry.name}`}
            className="flex-1 min-h-[44px] rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white py-2.5 px-3 text-sm font-bold inline-flex items-center justify-center gap-2 shadow-xs"
          >
            <FaPhoneAlt className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Call</span>
          </a>
          <a
            href={getWhatsAppHref(enquiry)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Message ${enquiry.name} on WhatsApp`}
            className="flex-1 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-3 text-sm font-bold inline-flex items-center justify-center gap-2 shadow-xs"
          >
            <FaWhatsapp className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
