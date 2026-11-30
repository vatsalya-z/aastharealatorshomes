"use client";

import React, { useState, useEffect } from "react";
import { EnquiryRecord, EnquiryStatus } from "@/lib/admin/types";
import { IconSearch, IconX, IconPhone, IconCheck } from "@/components/Icons";

const STATUS_OPTIONS: EnquiryStatus[] = [
  "New",
  "Contacted",
  "Follow-up Required",
  "Interested",
  "Converted",
  "Closed",
];

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [selectedProperty, setSelectedProperty] = useState("ALL");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  // Selected enquiry for side drawer
  const [activeEnquiry, setActiveEnquiry] = useState<EnquiryRecord | null>(null);
  const [newNoteText, setNewNoteText] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState("");

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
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
          setEnquiries(data.enquiries || []);
          setLoading(false);
        }
      } catch (err) {
        console.error("Fetch enquiries error:", err);
        if (isMounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, [searchTerm, selectedStatus, selectedProperty, sortOrder]);

  // Handle status update
  const handleUpdateStatus = async (enquiryId: string, newStatus: EnquiryStatus) => {
    try {
      setIsUpdatingStatus(true);
      const res = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: enquiryId, status: newStatus }),
      });
      if (!res.ok) throw new Error("Status update failed");
      const data = await res.json();

      setEnquiries((prev) =>
        prev.map((e) => (e.id === enquiryId ? data.enquiry : e))
      );
      if (activeEnquiry?.id === enquiryId) {
        setActiveEnquiry(data.enquiry);
      }
      setFeedbackMsg(`Status changed to ${newStatus}`);
      setTimeout(() => setFeedbackMsg(""), 2500);
    } catch (e) {
      console.error("Status update error:", e);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Handle adding internal note
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEnquiry || !newNoteText.trim()) return;

    try {
      const res = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: activeEnquiry.id,
          newNote: newNoteText.trim(),
        }),
      });
      if (!res.ok) throw new Error("Failed to save note");
      const data = await res.json();

      setEnquiries((prev) =>
        prev.map((item) => (item.id === activeEnquiry.id ? data.enquiry : item))
      );
      setActiveEnquiry(data.enquiry);
      setNewNoteText("");
      setFeedbackMsg("Internal note appended.");
      setTimeout(() => setFeedbackMsg(""), 2500);
    } catch (err) {
      console.error("Add note error:", err);
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    if (enquiries.length === 0) return;

    const headers = [
      "Enquiry ID",
      "Customer Name",
      "Phone",
      "Email",
      "Interested Property",
      "Source Page",
      "Enquiry Type",
      "Status",
      "Created Date",
      "Message",
    ];

    const rows = enquiries.map((enq) => [
      `"${enq.id}"`,
      `"${(enq.name || "").replace(/"/g, '""')}"`,
      `"${(enq.phone || "").replace(/"/g, '""')}"`,
      `"${(enq.email || "").replace(/"/g, '""')}"`,
      `"${(enq.propertyName || enq.propertySlug || "General").replace(/"/g, '""')}"`,
      `"${(enq.source || "").replace(/"/g, '""')}"`,
      `"${(enq.enquiryType || "").replace(/"/g, '""')}"`,
      `"${enq.status}"`,
      `"${new Date(enq.createdAt).toLocaleString("en-IN")}"`,
      `"${(enq.message || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Aastha_Leads_Report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "New":
        return "bg-amber-100 text-amber-800 border-amber-300 font-bold";
      case "Contacted":
        return "bg-blue-100 text-blue-800 border-blue-300 font-bold";
      case "Follow-up Required":
        return "bg-purple-100 text-purple-800 border-purple-300 font-bold";
      case "Interested":
        return "bg-emerald-100 text-emerald-800 border-emerald-300 font-bold";
      case "Converted":
        return "bg-teal-100 text-teal-800 border-teal-300 font-extrabold";
      case "Closed":
        return "bg-slate-100 text-slate-700 border-slate-300";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  // Distinct properties for dropdown
  const distinctProperties = Array.from(
    new Set(enquiries.map((e) => e.propertyName || e.propertySlug).filter(Boolean))
  );

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Customer Enquiries ({enquiries.length})
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Manage buyer leads, update consultation progress, and export customer dossiers
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 shadow-2xs transition-colors cursor-pointer"
          >
            <svg className="h-4 w-4 text-emerald-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search Box */}
          <div className="sm:col-span-5 relative">
            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, phone, email, or property..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A] transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <IconX className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="sm:col-span-3">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
            >
              <option value="ALL">All Statuses</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Property Filter */}
          <div className="sm:col-span-2">
            <select
              value={selectedProperty}
              onChange={(e) => setSelectedProperty(e.target.value)}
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

          {/* Sort Order */}
          <div className="sm:col-span-2">
            <select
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

      {/* Enquiries Data Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-16 text-center text-xs text-slate-400">
            Loading enquiries...
          </div>
        ) : enquiries.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-400">
            No matching enquiries found.
          </div>
        ) : (
          <>
            {/* Mobile Native Card View (visible on < md screens) */}
            <div className="block md:hidden divide-y divide-slate-100">
              {enquiries.map((enq) => {
                const dateStr = new Date(enq.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                });
                const cleanPhone = enq.phone.replace(/[^0-9]/g, "");

                return (
                  <div
                    key={enq.id}
                    onClick={() => setActiveEnquiry(enq)}
                    className="p-4 hover:bg-slate-50 transition-colors active:bg-slate-100 cursor-pointer space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="h-10 w-10 rounded-full bg-[#0F2A4A] text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
                          {enq.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm leading-tight">
                            {enq.name}
                          </div>
                          <span className="text-[11px] text-slate-400 font-mono">
                            {dateStr} • {enq.source}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] border shrink-0 ${getStatusBadgeClass(
                          enq.status
                        )}`}
                      >
                        {enq.status}
                      </span>
                    </div>

                    {/* Interested Property */}
                    <div className="rounded-xl bg-slate-50 p-2.5 text-xs flex items-center justify-between text-slate-700 border border-slate-100">
                      <span className="font-semibold truncate max-w-[210px]">
                        📍 {enq.propertyName || enq.propertySlug || "General Advisory"}
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium bg-white px-2 py-0.5 rounded-md border border-slate-200">
                        {enq.enquiryType}
                      </span>
                    </div>

                    {/* Quick Mobile Action Bar */}
                    <div className="flex items-center gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                      <a
                        href={`tel:${enq.phone}`}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#0F2A4A] text-white text-xs font-bold active:scale-95 transition-all shadow-xs"
                      >
                        <IconPhone className="h-3.5 w-3.5" />
                        <span>Call</span>
                      </a>
                      <a
                        href={`https://wa.me/91${cleanPhone}?text=${encodeURIComponent(
                          `Hello ${enq.name}, thank you for inquiring with Aastha Realators Homes regarding ${
                            enq.propertyName || "our properties"
                          }. How can we assist you?`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold active:scale-95 transition-all shadow-xs"
                      >
                        <span>WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setActiveEnquiry(enq)}
                        className="flex items-center justify-center py-2 px-3 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold active:scale-95 transition-all shadow-2xs"
                      >
                        Dossier
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View (hidden on mobile, visible on md+) */}
            <div className="hidden md:block overflow-x-auto no-scrollbar">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-extrabold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3">Lead Info</th>
                    <th className="py-3 px-3">Contact</th>
                    <th className="py-3 px-3">Interested Property</th>
                    <th className="py-3 px-3">Source &amp; Type</th>
                    <th className="py-3 px-3">Received On</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enquiries.map((enq) => (
                    <tr
                      key={enq.id}
                      onClick={() => setActiveEnquiry(enq)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="font-extrabold text-slate-900 text-sm">
                          {enq.name}
                        </div>
                        <span className="text-xs font-mono text-slate-400">
                          {enq.id}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="font-bold text-slate-900">{enq.phone}</div>
                        {enq.email && (
                          <div className="text-xs text-slate-500 truncate max-w-[150px]">
                            {enq.email}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-slate-800 max-w-[180px] truncate">
                        {enq.propertyName || enq.propertySlug || "General Advisory"}
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 max-w-[150px] truncate text-xs">
                        <div>{enq.source}</div>
                        <span className="text-xs text-slate-400 font-medium">
                          {enq.enquiryType}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 font-mono text-xs whitespace-nowrap">
                        {new Date(enq.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs border ${getStatusBadgeClass(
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
                          className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1 text-xs font-bold text-[#0F2A4A] shadow-2xs"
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

      {/* =================================================================== */}
      {/* SIDE DRAWER FOR ENQUIRY DOSSIER & NOTES */}
      {/* =================================================================== */}
      {activeEnquiry && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-fadeIn"
          onClick={() => setActiveEnquiry(null)}
        >
          <div
            className="relative w-full max-w-md h-full bg-white shadow-2xl flex flex-col justify-between p-5 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-4">
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F2A4A]">
                    Customer Dossier
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                    {activeEnquiry.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveEnquiry(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  <IconX className="h-4 w-4" />
                </button>
              </div>

              {/* Feedback toast */}
              {feedbackMsg && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-xs font-bold text-emerald-800 flex items-center gap-2">
                  <IconCheck className="h-4 w-4 text-emerald-600" />
                  <span>{feedbackMsg}</span>
                </div>
              )}

              {/* Quick Call / WhatsApp CTAs */}
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${activeEnquiry.phone}`}
                  className="rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white py-2 px-3 text-xs font-bold text-center inline-flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <IconPhone className="h-3.5 w-3.5" />
                  <span>Call {activeEnquiry.phone}</span>
                </a>
                <a
                  href={`https://wa.me/91${activeEnquiry.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                    `Hello ${activeEnquiry.name}, thank you for inquiring with Aastha Realators Homes regarding ${
                      activeEnquiry.propertyName || "our NCR developments"
                    }. How can we assist you today?`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-3 text-xs font-bold text-center inline-flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <span>WhatsApp</span>
                </a>
              </div>

              {/* Status Update Control */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                  Update Lead Status
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {STATUS_OPTIONS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={isUpdatingStatus}
                      onClick={() => handleUpdateStatus(activeEnquiry.id, st)}
                      className={`rounded-xl py-1.5 px-2 text-xs font-bold transition-all border text-center cursor-pointer ${
                        activeEnquiry.status === st
                          ? "bg-[#0F2A4A] text-white border-[#0F2A4A] shadow-xs"
                          : "bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-100"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Lead Details */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase">Interested Property</span>
                  <p className="font-extrabold text-slate-900 text-sm">
                    {activeEnquiry.propertyName || activeEnquiry.propertySlug || "General Portfolio"}
                  </p>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase">Customer Message</span>
                  <p className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 font-medium leading-relaxed mt-1">
                    {activeEnquiry.message}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 pt-1">
                  <div>
                    <span className="font-bold">Email:</span> {activeEnquiry.email || "N/A"}
                  </div>
                  <div>
                    <span className="font-bold">Source:</span> {activeEnquiry.source}
                  </div>
                </div>
              </div>

              {/* Internal Notes Timeline */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                    Internal Notes ({activeEnquiry.notes?.length || 0})
                  </h4>
                  <span className="text-xs text-slate-400">Visible only to team</span>
                </div>

                <form onSubmit={handleAddNote} className="space-y-2">
                  <textarea
                    rows={2}
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Add follow-up notes, site visit schedule, or customer feedback..."
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
                  />
                  <button
                    type="submit"
                    disabled={!newNoteText.trim()}
                    className="w-full rounded-xl bg-slate-900 hover:bg-black text-white py-2 text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                  >
                    + Add Note
                  </button>
                </form>

                <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar pr-1">
                  {(!activeEnquiry.notes || activeEnquiry.notes.length === 0) ? (
                    <p className="text-xs text-slate-400 text-center py-3 italic">
                      No internal notes recorded yet.
                    </p>
                  ) : (
                    activeEnquiry.notes.map((note) => (
                      <div
                        key={note.id}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                      >
                        <p className="text-slate-800 font-medium leading-snug">{note.text}</p>
                        <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                          <span>{note.admin}</span>
                          <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
