"use client";

import React from "react";
import { EnquiryRecord, EnquiryStatus } from "@/lib/admin/types";
import { IconMapPin } from "@/components/Icons";
import { FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import {
  LEAD_STATUS_OPTIONS,
  formatLeadShortDate,
  getInitials,
  getLeadStatusBadgeClass,
  getTelHref,
  getWhatsAppHref,
} from "./leadUtils";

interface LeadCardProps {
  lead: EnquiryRecord;
  onSelect: (lead: EnquiryRecord) => void;
  onStatusChange: (leadId: string, status: EnquiryStatus) => void;
  updatingStatus?: boolean;
}

export function LeadCard({
  lead,
  onSelect,
  onStatusChange,
  updatingStatus = false,
}: LeadCardProps) {
  const propertyLabel =
    lead.propertyName || lead.interestedProject || lead.propertySlug || "General Enquiry";

  return (
    <article
      onClick={() => onSelect(lead)}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3 active:bg-slate-50 transition-colors cursor-pointer"
    >
      {/* Top Row: Avatar, Name, Phone, Date & Status Badge */}
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-11 w-11 rounded-full bg-[#0F2A4A] text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs">
            {getInitials(lead.name)}
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-slate-900 text-base leading-snug truncate">
              {lead.name}
            </h3>
            <p className="text-sm text-slate-600 font-medium truncate">
              {lead.phone}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          <span
            className={`inline-block px-2.5 py-0.5 rounded-full text-xs border ${getLeadStatusBadgeClass(
              lead.status
            )}`}
          >
            {lead.status}
          </span>
          <span className="text-xs text-slate-500 font-medium">
            {formatLeadShortDate(lead.createdAt)}
          </span>
        </div>
      </div>

      {/* Interested Property Strip */}
      <div className="rounded-xl bg-slate-50 px-3 py-2 text-xs sm:text-sm flex items-center justify-between gap-2 text-slate-700 border border-slate-100">
        <span className="font-semibold truncate flex items-center gap-1.5 min-w-0">
          <IconMapPin className="h-3.5 w-3.5 text-[#D4A017] shrink-0" />
          <span className="truncate">{propertyLabel}</span>
        </span>
        {lead.notes && lead.notes.length > 0 && (
          <span className="shrink-0 text-[11px] font-bold text-[#0F2A4A] bg-white px-2 py-0.5 rounded-md border border-slate-200">
            {lead.notes.length} {lead.notes.length === 1 ? "note" : "notes"}
          </span>
        )}
      </div>

      {/* Quick Actions: Call, WhatsApp & Inline Status Change */}
      <div
        className="grid grid-cols-12 items-center gap-2 pt-0.5"
        onClick={(e) => e.stopPropagation()}
      >
        <a
          href={getTelHref(lead.phone)}
          aria-label={`Call ${lead.name}`}
          className="col-span-4 min-h-[44px] flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white text-xs sm:text-sm font-bold transition-colors shadow-2xs"
        >
          <FaPhoneAlt className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Call</span>
        </a>

        <a
          href={getWhatsAppHref(lead)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp ${lead.name}`}
          className="col-span-4 min-h-[44px] flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors shadow-2xs"
        >
          <FaWhatsapp className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>

        <div className="col-span-4">
          <label htmlFor={`card-status-${lead.id}`} className="sr-only">
            Change status for {lead.name}
          </label>
          <select
            id={`card-status-${lead.id}`}
            value={lead.status}
            disabled={updatingStatus}
            onChange={(e) => onStatusChange(lead.id, e.target.value as EnquiryStatus)}
            className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A] disabled:opacity-60"
          >
            {LEAD_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>
    </article>
  );
}
