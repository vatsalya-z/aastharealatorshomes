"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { EnquiryRecord, EnquiryStatus } from "@/lib/admin/types";
import type {
  DailyVisitsAndEnquiriesData,
  PropertyVisitsReport,
} from "@/lib/admin/propertyVisits";
import {
  IconArrowRight,
  IconCheckCircle,
  IconClock,
  IconMail,
  IconTrendingUp,
} from "@/components/Icons";
import { LeadCard } from "@/components/admin/LeadCard";
import { LeadDetailSheet } from "@/components/admin/LeadDetailSheet";
import { AdminToast, ToastState } from "@/components/admin/AdminToast";
import { PropertyVisitList } from "@/components/admin/PropertyVisitList";
import { VisitsEnquiriesChart } from "@/components/admin/VisitsEnquiriesChart";
import { formatLeadDate, getLeadStatusBadgeClass } from "@/components/admin/leadUtils";

const INITIAL_VISIBLE = 6;

function getTodayISTDateString(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().split("T")[0];
  }
}

interface DashboardClientProps {
  propertyVisitsReport: PropertyVisitsReport;
  chartData: DailyVisitsAndEnquiriesData;
}

export function DashboardClient({ propertyVisitsReport, chartData }: DashboardClientProps) {
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRecord | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    let isMounted = true;
    async function loadLeads() {
      try {
        const res = await fetch("/api/admin/enquiries?sort=newest");
        if (!res.ok) throw new Error("Failed to load leads");
        const data = await res.json();
        if (isMounted) {
          setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : []);
          setLoading(false);
        }
      } catch (err) {
        console.error("Dashboard leads fetch error:", err);
        if (isMounted) {
          setLoading(false);
          showToast("error", "Failed to load leads. Please try again.");
        }
      }
    }
    loadLeads();
    return () => {
      isMounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const todayIST = getTodayISTDateString();
    let todayNew = 0;
    let newPending = 0;
    let followUp = 0;
    let converted = 0;

    for (const enq of enquiries) {
      if (enq.status === "New") newPending++;
      if (enq.status === "Follow-up Required") followUp++;
      if (enq.status === "Converted") converted++;
      try {
        const createdIST = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Kolkata",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date(enq.createdAt));
        if (createdIST === todayIST) todayNew++;
      } catch {
        // Ignore malformed dates
      }
    }

    return {
      total: enquiries.length,
      todayNew,
      newPending,
      followUp,
      converted,
    };
  }, [enquiries]);

  const handleEnquiryUpdated = (updated: EnquiryRecord) => {
    setEnquiries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    if (selectedEnquiry?.id === updated.id) {
      setSelectedEnquiry(updated);
    }
  };

  const handleQuickStatusChange = async (enquiryId: string, newStatus: EnquiryStatus) => {
    try {
      setUpdatingId(enquiryId);
      const res = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: enquiryId, status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      const data = await res.json();
      handleEnquiryUpdated(data.enquiry);
      showToast("success", `Status updated to ${newStatus}`);
    } catch {
      showToast("error", "Unable to update lead status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const visibleLeads = enquiries.slice(0, visibleCount);
  const hasMoreLeads = visibleCount < enquiries.length;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* =================================================================== */}
      {/* 1. LEAD-FOCUSED SUMMARY CARDS                                       */}
      {/* =================================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Total Leads */}
        <Link
          href="/admin/enquiries"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-[#0F2A4A]/40 transition-colors block"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Leads
            </span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0F2A4A]">
              <IconMail className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900">
              {loading ? "--" : stats.total.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-[#0F2A4A] bg-slate-100 px-2 py-0.5 rounded-md">
              Today: {loading ? 0 : stats.todayNew}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            All captured enquiries
          </p>
        </Link>

        {/* Card 2: New / Pending */}
        <Link
          href="/admin/enquiries?status=New"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-amber-400 transition-colors block"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              New / Pending
            </span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <IconTrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900">
              {loading ? "--" : stats.newPending.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-md">
              Uncontacted
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            First call pending
          </p>
        </Link>

        {/* Card 3: Follow-up Required */}
        <Link
          href="/admin/enquiries?status=Follow-up+Required"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-purple-400 transition-colors block"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Follow-up
            </span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
              <IconClock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900">
              {loading ? "--" : stats.followUp.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-purple-900 bg-purple-100 px-2 py-0.5 rounded-md">
              Callback
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            Follow-up required leads
          </p>
        </Link>

        {/* Card 4: Converted */}
        <Link
          href="/admin/enquiries?status=Converted"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-emerald-400 transition-colors block"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Converted
            </span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <IconCheckCircle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-[#0F2A4A]">
              {loading ? "--" : stats.converted.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded-md">
              Closed Won
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            Successful conversions
          </p>
        </Link>
      </div>

      {/* =================================================================== */}
      {/* 2. DATE-WISE PROPERTY VISITS & ENQUIRIES CHART                      */}
      {/* =================================================================== */}
      <VisitsEnquiriesChart data={chartData} />

      {/* =================================================================== */}
      {/* 3. RECENT LEADS                                                     */}
      {/* =================================================================== */}
      <section className="space-y-3 md:rounded-2xl md:border md:border-slate-200 md:bg-white md:p-6 md:shadow-xs">
        <div className="flex items-center justify-between gap-2 md:pb-3 md:border-b md:border-slate-200">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Recent Leads
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Call, message on WhatsApp, or update status on recent enquiries
            </p>
          </div>
          <Link
            href="/admin/enquiries"
            className="text-xs sm:text-sm font-bold text-[#0F2A4A] hover:underline inline-flex items-center gap-1 rounded-xl bg-white md:bg-[#0F2A4A]/10 border border-slate-200 md:border-0 px-3 py-2 shrink-0"
          >
            <span>View All</span>
            <IconArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3" aria-label="Loading leads">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 motion-safe:animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-full bg-slate-200" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-36 rounded bg-slate-200" />
                    <div className="h-3 w-24 rounded bg-slate-100" />
                  </div>
                </div>
                <div className="h-10 w-full rounded-xl bg-slate-100" />
              </div>
            ))}
          </div>
        ) : enquiries.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-12 px-4 text-center space-y-2">
            <p className="text-base font-bold text-slate-800">No leads found yet</p>
            <p className="text-sm text-slate-500">
              New customer enquiries submitted from the website will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Native Card List (< 768px) */}
            <div className="block md:hidden space-y-3">
              {visibleLeads.map((enq) => (
                <LeadCard
                  key={enq.id}
                  lead={enq}
                  onSelect={setSelectedEnquiry}
                  onStatusChange={handleQuickStatusChange}
                  updatingStatus={updatingId === enq.id}
                />
              ))}
            </div>

            {/* Desktop Table (>= 768px) */}
            <div className="hidden md:block overflow-x-auto no-scrollbar">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-extrabold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3">Lead Name</th>
                    <th className="py-3 px-3">Phone &amp; Email</th>
                    <th className="py-3 px-3">Interested Property</th>
                    <th className="py-3 px-3">Source Page</th>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleLeads.map((enq) => (
                    <tr
                      key={enq.id}
                      onClick={() => setSelectedEnquiry(enq)}
                      className="hover:bg-slate-50/70 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-3 font-bold text-slate-900 whitespace-nowrap">
                        {enq.name}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-800">{enq.phone}</div>
                        {enq.email && <div className="text-xs text-slate-400">{enq.email}</div>}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-800 max-w-[180px] truncate">
                        {enq.propertyName || enq.interestedProject || enq.propertySlug || "General Enquiry"}
                      </td>
                      <td className="py-3 px-3 text-slate-500 max-w-[140px] truncate font-medium">
                        {enq.source}
                      </td>
                      <td className="py-3 px-3 text-slate-500 text-xs whitespace-nowrap">
                        {formatLeadDate(enq.createdAt)}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs border ${getLeadStatusBadgeClass(
                            enq.status
                          )}`}
                        >
                          {enq.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedEnquiry(enq);
                          }}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-[#0F2A4A] hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Load More Pagination */}
            {hasMoreLeads && (
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + INITIAL_VISIBLE)}
                  className="w-full sm:w-auto min-h-[44px] rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white px-5 py-2.5 text-sm font-bold transition-colors cursor-pointer"
                >
                  Load More Leads ({enquiries.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* =================================================================== */}
      {/* 3. RECENT PROPERTY PAGE VISITS                                      */}
      {/* =================================================================== */}
      <section className="space-y-3 md:rounded-2xl md:border md:border-slate-200 md:bg-white md:p-6 md:shadow-xs">
        <div className="flex items-center justify-between gap-2 md:pb-3 md:border-b md:border-slate-200">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Recent Property Visits
              </h2>
              <span className="inline-flex items-center rounded-full bg-emerald-100 text-emerald-900 px-2.5 py-0.5 text-xs font-bold">
                Today: {propertyVisitsReport.todayVisits}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              See which property page was visited, when, and from which device
            </p>
          </div>
          <Link
            href="/admin/property-visits"
            className="text-xs sm:text-sm font-bold text-[#0F2A4A] hover:underline inline-flex items-center gap-1 rounded-xl bg-white md:bg-[#0F2A4A]/10 border border-slate-200 md:border-0 px-3 py-2 shrink-0"
          >
            <span>All Visits</span>
            <IconArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <PropertyVisitList visits={propertyVisitsReport.visits} />
      </section>

      {/* Full-Screen Mobile / Drawer Desktop Lead Detail View */}
      <LeadDetailSheet
        enquiry={selectedEnquiry}
        onClose={() => setSelectedEnquiry(null)}
        onEnquiryUpdated={handleEnquiryUpdated}
        onNotify={showToast}
        showManageLink
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
