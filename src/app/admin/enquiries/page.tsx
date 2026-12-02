"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { EnquiryRecord, EnquiryStatus } from "@/lib/admin/types";
import { IconDownload, IconFilter, IconSearch, IconX } from "@/components/Icons";
import { LeadCard } from "@/components/admin/LeadCard";
import { LeadDetailSheet } from "@/components/admin/LeadDetailSheet";
import { AdminToast, ToastState } from "@/components/admin/AdminToast";
import {
  LEAD_STATUS_OPTIONS,
  exportLeadsToCSV,
  formatLeadDate,
  getLeadStatusBadgeClass,
} from "@/components/admin/leadUtils";

const PAGE_SIZE = 15;

function EnquiriesContent() {
  const searchParams = useSearchParams();
  const urlStatus = searchParams.get("status");

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>(urlStatus || "ALL");
  const [selectedProperty, setSelectedProperty] = useState("ALL");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Mobile Filter Bottom Sheet State
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [draftStatus, setDraftStatus] = useState<string>(urlStatus || "ALL");
  const [draftProperty, setDraftProperty] = useState<string>("ALL");
  const [draftSort, setDraftSort] = useState<"newest" | "oldest">("newest");

  // Active Enquiry Detail Sheet & Feedback
  const [activeEnquiry, setActiveEnquiry] = useState<EnquiryRecord | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [prevUrlStatus, setPrevUrlStatus] = useState<string | null>(urlStatus);

  // Sync URL ?status= changes (e.g. switching between Leads & Follow-ups tabs)
  if (urlStatus !== prevUrlStatus) {
    setPrevUrlStatus(urlStatus);
    const nextStatus = urlStatus || "ALL";
    setSelectedStatus(nextStatus);
    setDraftStatus(nextStatus);
    setVisibleCount(PAGE_SIZE);
  }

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
          search: searchTerm,
          status: selectedStatus,
          property: selectedProperty,
          sort: sortOrder,
        });
        const res = await fetch(`/api/admin/enquiries?${params}`);
        if (!res.ok) throw new Error("Failed to fetch enquiries");
        const data = await res.json();
        if (isMounted) {
          setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : []);
          setLoading(false);
        }
      } catch (err) {
        console.error("Fetch enquiries error:", err);
        if (isMounted) {
          setLoading(false);
          showToast("error", "Failed to load leads. Please try again.");
        }
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, [searchTerm, selectedStatus, selectedProperty, sortOrder]);

  const distinctProperties = useMemo(() => {
    return Array.from(
      new Set(
        enquiries
          .map((e) => e.propertyName || e.interestedProject || e.propertySlug)
          .filter(Boolean)
      )
    );
  }, [enquiries]);

  const handleEnquiryUpdated = (updated: EnquiryRecord) => {
    setEnquiries((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    if (activeEnquiry?.id === updated.id) {
      setActiveEnquiry(updated);
    }
  };

  const handleQuickStatusChange = async (
    enquiryId: string,
    newStatus: EnquiryStatus
  ) => {
    try {
      setUpdatingId(enquiryId);
      const res = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: enquiryId, status: newStatus }),
      });
      if (!res.ok) throw new Error("Status update failed");
      const data = await res.json();
      handleEnquiryUpdated(data.enquiry);
      showToast("success", `Status updated to ${newStatus}`);
    } catch {
      showToast("error", "Unable to update status. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExport = () => {
    const ok = exportLeadsToCSV(enquiries, "Aastha_Leads_Report");
    if (ok) {
      showToast("success", `Exported ${enquiries.length} leads to CSV.`);
    } else {
      showToast("error", "No leads available to export.");
    }
  };

  const activeFilterCount =
    (selectedStatus !== "ALL" ? 1 : 0) +
    (selectedProperty !== "ALL" ? 1 : 0) +
    (sortOrder !== "newest" ? 1 : 0);

  const openFilterSheet = () => {
    setDraftStatus(selectedStatus);
    setDraftProperty(selectedProperty);
    setDraftSort(sortOrder);
    setFilterSheetOpen(true);
  };

  const applyFilterSheet = (e: React.FormEvent) => {
    e.preventDefault();
    setSelectedStatus(draftStatus);
    setSelectedProperty(draftProperty);
    setSortOrder(draftSort);
    setVisibleCount(PAGE_SIZE);
    setFilterSheetOpen(false);
  };

  const resetAllFilters = () => {
    setSearchTerm("");
    setSelectedStatus("ALL");
    setSelectedProperty("ALL");
    setSortOrder("newest");
    setDraftStatus("ALL");
    setDraftProperty("ALL");
    setDraftSort("newest");
    setVisibleCount(PAGE_SIZE);
    setFilterSheetOpen(false);
  };

  const visibleEnquiries = enquiries.slice(0, visibleCount);
  const hasMore = visibleCount < enquiries.length;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
            Customer Enquiries ({enquiries.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Manage buyer leads, update status, and save follow-up notes
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={enquiries.length === 0}
          className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50"
        >
          <IconDownload className="h-4 w-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Mobile Search + Filter Button + Quick Status Chips (< 768px) */}
      <div className="md:hidden space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <IconSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <input
              type="search"
              enterKeyHint="search"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search by name, phone, email, or property..."
              aria-label="Search leads"
              className="w-full min-h-[44px] pl-10 pr-9 py-2.5 rounded-xl border border-slate-300 bg-white text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <IconX className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={openFilterSheet}
            aria-label="Open lead filters"
            className="relative min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <IconFilter className="h-4 w-4 text-[#0F2A4A]" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-[20px] px-1 items-center justify-center rounded-full bg-[#0F2A4A] text-white text-[11px] font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Quick Status Scroll Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {["ALL", ...LEAD_STATUS_OPTIONS].map((status) => {
            const active = selectedStatus === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setSelectedStatus(status);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#0F2A4A] text-white border-[#0F2A4A]"
                    : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                }`}
              >
                {status === "ALL" ? "All Leads" : status}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Filter & Search Bar (>= 768px) */}
      <div className="hidden md:block rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-5 relative">
            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search by name, phone, email, or property..."
              aria-label="Search leads"
              className="w-full pl-9 pr-9 py-2 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <IconX className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="col-span-3">
            <label htmlFor="desktop-status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="desktop-status-filter"
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
            >
              <option value="ALL">All Statuses</option>
              {LEAD_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-2">
            <label htmlFor="desktop-property-filter" className="sr-only">
              Filter by property
            </label>
            <select
              id="desktop-property-filter"
              value={selectedProperty}
              onChange={(e) => {
                setSelectedProperty(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
            >
              <option value="ALL">All Properties</option>
              {distinctProperties.map((p) => (
                <option key={String(p)} value={String(p)}>
                  {String(p)}
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-2">
            <label htmlFor="desktop-sort-filter" className="sr-only">
              Sort order
            </label>
            <select
              id="desktop-sort-filter"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as "newest" | "oldest")}
              className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Leads List Container */}
      <div className="md:rounded-2xl md:border md:border-slate-200 md:bg-white md:overflow-hidden md:shadow-xs">
        {loading ? (
          <div className="space-y-3 md:p-4" aria-label="Loading enquiries">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 motion-safe:animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-full bg-slate-200" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-40 rounded bg-slate-200" />
                    <div className="h-3 w-28 rounded bg-slate-100" />
                  </div>
                </div>
                <div className="h-10 w-full rounded-xl bg-slate-100" />
              </div>
            ))}
          </div>
        ) : enquiries.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 md:border-0 bg-white py-14 px-4 text-center space-y-3">
            <p className="text-base font-bold text-slate-800">No leads found</p>
            <p className="text-sm text-slate-500">
              {searchTerm || activeFilterCount > 0
                ? "No leads match the selected filters or search query."
                : "All buyer enquiries submitted from the website will appear here."}
            </p>
            {(searchTerm || activeFilterCount > 0) && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[44px] rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white px-5 py-2 text-sm font-bold cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Native Cards (< 768px) */}
            <div className="block md:hidden space-y-3">
              {visibleEnquiries.map((enq) => (
                <LeadCard
                  key={enq.id}
                  lead={enq}
                  onSelect={setActiveEnquiry}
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
                    <th className="py-3 px-3">Contact</th>
                    <th className="py-3 px-3">Interested Property</th>
                    <th className="py-3 px-3">Source &amp; Type</th>
                    <th className="py-3 px-3">Received On</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleEnquiries.map((enq) => (
                    <tr
                      key={enq.id}
                      onClick={() => setActiveEnquiry(enq)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="font-extrabold text-slate-900 text-sm">
                          {enq.name}
                        </div>
                        {enq.notes && enq.notes.length > 0 && (
                          <span className="text-xs text-slate-500 font-medium">
                            {enq.notes.length} {enq.notes.length === 1 ? "note" : "notes"}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="font-bold text-slate-900">{enq.phone}</div>
                        {enq.email && (
                          <div className="text-xs text-slate-500 truncate max-w-[160px]">
                            {enq.email}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-slate-800 max-w-[180px] truncate">
                        {enq.propertyName || enq.interestedProject || enq.propertySlug || "General Advisory"}
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 max-w-[160px] truncate text-xs">
                        <div>{enq.source}</div>
                        <span className="text-xs text-slate-400 font-medium">
                          {enq.enquiryType}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 text-xs whitespace-nowrap">
                        {formatLeadDate(enq.createdAt)}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs border ${getLeadStatusBadgeClass(
                            enq.status
                          )}`}
                        >
                          {enq.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveEnquiry(enq);
                          }}
                          className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#0F2A4A] shadow-2xs cursor-pointer"
                        >
                          Manage Dossier &rarr;
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Pagination / Load More */}
      {!loading && hasMore && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="w-full sm:w-auto min-h-[44px] rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white px-6 py-2.5 text-sm font-bold shadow-xs transition-colors cursor-pointer"
          >
            Load More Leads ({enquiries.length - visibleCount} remaining)
          </button>
        </div>
      )}

      {/* Mobile Filter Bottom Sheet */}
      {filterSheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-filter-sheet-title"
          className="fixed inset-0 z-50 md:hidden flex items-end bg-black/60 backdrop-blur-xs"
          onClick={() => setFilterSheetOpen(false)}
        >
          <form
            onSubmit={applyFilterSheet}
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-t-3xl bg-white p-5 space-y-4 shadow-2xl safe-bottom"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 id="mobile-filter-sheet-title" className="text-base font-extrabold text-slate-900">
                Filter Leads
              </h3>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                aria-label="Close filters"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700 cursor-pointer"
              >
                <IconX className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="sheet-status" className="block text-xs font-bold text-slate-600 uppercase mb-1">
                  Lead Status
                </label>
                <select
                  id="sheet-status"
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-base font-semibold text-slate-900"
                >
                  <option value="ALL">All Statuses</option>
                  {LEAD_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sheet-property" className="block text-xs font-bold text-slate-600 uppercase mb-1">
                  Interested Property
                </label>
                <select
                  id="sheet-property"
                  value={draftProperty}
                  onChange={(e) => setDraftProperty(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-base font-semibold text-slate-900"
                >
                  <option value="ALL">All Properties</option>
                  {distinctProperties.map((p) => (
                    <option key={String(p)} value={String(p)}>
                      {String(p)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sheet-sort" className="block text-xs font-bold text-slate-600 uppercase mb-1">
                  Sort Order
                </label>
                <select
                  id="sheet-sort"
                  value={draftSort}
                  onChange={(e) => setDraftSort(e.target.value as "newest" | "oldest")}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-base font-semibold text-slate-900"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-bold cursor-pointer"
              >
                Reset All
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white text-sm font-bold cursor-pointer"
              >
                Apply Filters
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Full-Screen Mobile / Drawer Desktop Lead Detail View */}
      <LeadDetailSheet
        enquiry={activeEnquiry}
        onClose={() => setActiveEnquiry(null)}
        onEnquiryUpdated={handleEnquiryUpdated}
        onNotify={showToast}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default function AdminEnquiriesPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm font-medium text-slate-500">
          Loading leads...
        </div>
      }
    >
      <EnquiriesContent />
    </Suspense>
  );
}
