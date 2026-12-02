"use client";

import React, { useEffect, useState } from "react";
import { EnquiryRecord } from "@/lib/admin/types";
import { IconDownload, IconMapPin } from "@/components/Icons";
import { AdminToast, ToastState } from "@/components/admin/AdminToast";
import {
  LEAD_STATUS_OPTIONS,
  exportLeadsToCSV,
  formatLeadDate,
  formatLeadShortDate,
  getLeadStatusBadgeClass,
} from "@/components/admin/leadUtils";

const PREVIEW_STEP = 15;

export default function AdminReportsPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [visibleCount, setVisibleCount] = useState(PREVIEW_STEP);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          status: statusFilter,
          sort: "newest",
        });
        const res = await fetch(`/api/admin/enquiries?${params}`);
        if (!res.ok) throw new Error("Failed to load leads");
        const data = await res.json();
        if (isMounted) {
          setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : []);
          setVisibleCount(PREVIEW_STEP);
          setLoading(false);
        }
      } catch (e) {
        console.error("Report fetch error:", e);
        if (isMounted) {
          setLoading(false);
          showToast("error", "Failed to load leads report. Please try again.");
        }
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, [statusFilter]);

  const handleExport = () => {
    const ok = exportLeadsToCSV(enquiries, "Aastha_Enquiries_Report");
    if (ok) {
      showToast("success", `Downloaded ${enquiries.length} leads as CSV.`);
    } else {
      showToast("error", "No leads available to export.");
    }
  };

  const previewRows = enquiries.slice(0, visibleCount);
  const hasMore = visibleCount < enquiries.length;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
          Lead Reports &amp; CSV Export
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Filter customer leads by status and download a CSV report
        </p>
      </div>

      {/* Export Controls Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="w-full sm:max-w-xs">
            <label
              htmlFor="report-status-filter"
              className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5"
            >
              Filter by Lead Status
            </label>
            <select
              id="report-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-base md:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
            >
              <option value="ALL">All Statuses</option>
              {LEAD_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleExport}
            disabled={loading || enquiries.length === 0}
            className="w-full sm:w-auto min-h-[44px] rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white px-5 py-2.5 text-sm font-bold shadow-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <IconDownload className="h-4 w-4" />
            <span>Download Leads CSV ({enquiries.length})</span>
          </button>
        </div>
      </div>

      {/* Live Preview Container */}
      <div className="md:rounded-2xl md:border md:border-slate-200 md:bg-white md:p-5 md:shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900">
            Leads Preview ({enquiries.length} records)
          </h3>
        </div>

        {loading ? (
          <div className="space-y-3" aria-label="Loading leads preview">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 motion-safe:animate-pulse"
              >
                <div className="h-4 w-40 rounded bg-slate-200" />
                <div className="h-3 w-28 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : enquiries.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 md:border-0 bg-white py-12 px-4 text-center space-y-2">
            <p className="text-base font-bold text-slate-800">No leads found</p>
            <p className="text-sm text-slate-500">
              No lead records found for the selected status.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Preview Cards (< 768px) */}
            <div className="block md:hidden space-y-2.5">
              {previewRows.map((enq) => (
                <div
                  key={enq.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-base text-slate-900 truncate">
                        {enq.name}
                      </div>
                      <div className="text-sm text-slate-600 font-medium">{enq.phone}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs border ${getLeadStatusBadgeClass(
                          enq.status
                        )}`}
                      >
                        {enq.status}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatLeadShortDate(enq.createdAt)}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 truncate">
                    <IconMapPin className="h-3.5 w-3.5 text-[#D4A017] shrink-0" />
                    <span className="truncate">
                      {enq.propertyName || enq.interestedProject || enq.propertySlug || "General"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table (>= 768px) */}
            <div className="hidden md:block overflow-x-auto no-scrollbar max-h-[480px]">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-extrabold border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3">Lead Name</th>
                    <th className="py-2.5 px-3">Phone</th>
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">Property</th>
                    <th className="py-2.5 px-3">Source</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {previewRows.map((enq) => (
                    <tr key={enq.id}>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{enq.name}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">{enq.phone}</td>
                      <td className="py-2.5 px-3 text-slate-600">{enq.email || "—"}</td>
                      <td className="py-2.5 px-3 text-slate-700">
                        {enq.propertyName || enq.interestedProject || enq.propertySlug || "General"}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 text-xs">{enq.source}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs border ${getLeadStatusBadgeClass(
                            enq.status
                          )}`}
                        >
                          {enq.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 text-xs whitespace-nowrap">
                        {formatLeadDate(enq.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {hasMore && (
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PREVIEW_STEP)}
                  className="w-full sm:w-auto min-h-[44px] rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white px-5 py-2 text-sm font-bold cursor-pointer"
                >
                  Load More ({enquiries.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
