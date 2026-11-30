"use client";

import React, { useState, useEffect } from "react";
import { EnquiryRecord, PropertyMetric, TrafficDataPoint } from "@/lib/admin/types";

export default function AdminReportsPage() {
  const [reportType, setReportType] = useState<"enquiries" | "properties" | "traffic">("enquiries");
  const [dateRange, setDateRange] = useState("30");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [properties, setProperties] = useState<PropertyMetric[]>([]);
  const [traffic, setTraffic] = useState<TrafficDataPoint[]>([]);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        if (reportType === "enquiries") {
          const res = await fetch(`/api/admin/enquiries?status=${statusFilter}&sort=newest`);
          const data = await res.json();
          if (isMounted) {
            setEnquiries(data.enquiries || []);
            setLoading(false);
          }
        } else {
          const res = await fetch(`/api/admin/analytics?filter=${dateRange}`);
          const data = await res.json();
          if (isMounted) {
            setProperties(data.propertyMetrics || []);
            setTraffic(data.trafficChart || []);
            setLoading(false);
          }
        }
      } catch (e) {
        console.error("Report fetch error:", e);
        if (isMounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, [reportType, statusFilter, dateRange]);

  // Export Enquiries CSV
  const exportEnquiriesCSV = () => {
    const headers = [
      "Enquiry ID",
      "Customer Name",
      "Phone",
      "Email",
      "Property Name",
      "Source Page",
      "Status",
      "Submission Date",
      "Message",
    ];

    const rows = enquiries.map((enq) => [
      `"${enq.id}"`,
      `"${(enq.name || "").replace(/"/g, '""')}"`,
      `"${(enq.phone || "").replace(/"/g, '""')}"`,
      `"${(enq.email || "").replace(/"/g, '""')}"`,
      `"${(enq.propertyName || enq.propertySlug || "General").replace(/"/g, '""')}"`,
      `"${(enq.source || "").replace(/"/g, '""')}"`,
      `"${enq.status}"`,
      `"${new Date(enq.createdAt).toLocaleString("en-IN")}"`,
      `"${(enq.message || "").replace(/"/g, '""')}"`,
    ]);

    downloadCSV(headers, rows, "Aastha_Enquiries_Report");
  };

  // Export Properties CSV
  const exportPropertiesCSV = () => {
    const headers = [
      "Project Slug",
      "Project Name",
      "Location",
      "Total Views",
      "Today Views",
      "Enquiry Button Clicks",
      "Popup Openings",
      "Leads Received",
      "Conversion Rate (%)",
    ];

    const rows = properties.map((p) => [
      `"${p.slug}"`,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${(p.location || "").replace(/"/g, '""')}"`,
      p.views,
      p.todayViews,
      p.enquiryClicks,
      p.popupOpens,
      p.enquiries,
      p.conversionRate,
    ]);

    downloadCSV(headers, rows, "Aastha_Property_Performance_Report");
  };

  // Export Traffic CSV
  const exportTrafficCSV = () => {
    const headers = ["Date", "Unique Visitors", "Total Page Views"];
    const rows = traffic.map((t) => [`"${t.date}"`, t.visitors, t.pageViews]);
    downloadCSV(headers, rows, "Aastha_Website_Traffic_Report");
  };

  const downloadCSV = (headers: string[], rows: (string | number)[][], filename: string) => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-extrabold text-slate-900">
          Executive Reports &amp; Data Exports
        </h2>
        <p className="text-xs text-slate-500 font-medium">
          Generate audit-ready CSV exports for customer enquiries, property performance, and traffic trends
        </p>
      </div>

      {/* Report Configuration Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        {/* Report Type Tabs */}
        <div>
          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
            Select Report Dataset
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { id: "enquiries", label: "Customer Enquiries (Leads)", desc: "Full CRM customer dossiers & statuses" },
              { id: "properties", label: "Property Performance", desc: "Views, enquiries & conversion rates" },
              { id: "traffic", label: "Website Traffic & Hits", desc: "Daily visitor counts & page engagement" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReportType(tab.id as typeof reportType)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  reportType === tab.id
                    ? "border-[#0F2A4A] bg-[#0F2A4A]/5 shadow-xs ring-1 ring-[#0F2A4A]"
                    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                }`}
              >
                <div className="font-extrabold text-xs text-slate-900">{tab.label}</div>
                <div className="text-xs text-slate-500 mt-0.5">{tab.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {reportType === "enquiries" ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 py-1 px-2.5 text-xs font-semibold text-slate-800 bg-slate-50"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Follow-up Required">Follow-up Required</option>
                  <option value="Interested">Interested</option>
                  <option value="Converted">Converted</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">Timeline:</span>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="rounded-lg border border-slate-300 py-1 px-2.5 text-xs font-semibold text-slate-800 bg-slate-50"
                >
                  <option value="7">Last 7 Days</option>
                  <option value="30">Last 30 Days</option>
                  <option value="90">Last 90 Days</option>
                </select>
              </div>
            )}
          </div>

          {/* Export Action Button */}
          <button
            type="button"
            onClick={
              reportType === "enquiries"
                ? exportEnquiriesCSV
                : reportType === "properties"
                ? exportPropertiesCSV
                : exportTrafficCSV
            }
            className="rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white px-4 py-2 text-xs font-extrabold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <svg className="h-4 w-4 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>Download {reportType.toUpperCase()} CSV Export</span>
          </button>
        </div>
      </div>

      {/* Live Preview Container */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-extrabold text-slate-900 mb-3">
          Dataset Preview ({reportType === "enquiries" ? enquiries.length : reportType === "properties" ? properties.length : traffic.length} records)
        </h3>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading dataset preview...</div>
        ) : reportType === "enquiries" ? (
          <div className="overflow-x-auto no-scrollbar max-h-96">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-extrabold border-b border-slate-200 sticky top-0">
                <tr>
                  <th className="py-2.5 px-3">Lead Name</th>
                  <th className="py-2.5 px-3">Phone</th>
                  <th className="py-2.5 px-3">Property</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {enquiries.slice(0, 15).map((e) => (
                  <tr key={e.id}>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{e.name}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{e.phone}</td>
                    <td className="py-2.5 px-3 text-slate-700">{e.propertyName || e.propertySlug || "General"}</td>
                    <td className="py-2.5 px-3 font-bold">{e.status}</td>
                    <td className="py-2.5 px-3 text-slate-500 font-mono text-xs">{new Date(e.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : reportType === "properties" ? (
          <div className="overflow-x-auto no-scrollbar max-h-96">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-extrabold border-b border-slate-200 sticky top-0">
                <tr>
                  <th className="py-2.5 px-3">Property</th>
                  <th className="py-2.5 px-3 text-center">Views</th>
                  <th className="py-2.5 px-3 text-center">Enquiry Clicks</th>
                  <th className="py-2.5 px-3 text-center">Leads</th>
                  <th className="py-2.5 px-3 text-center">Conversion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {properties.slice(0, 15).map((p) => (
                  <tr key={p.slug}>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{p.name}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-slate-900">{p.views}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-amber-700">{p.enquiryClicks}</td>
                    <td className="py-2.5 px-3 text-center font-extrabold text-emerald-700">{p.enquiries}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-[#0F2A4A]">{p.conversionRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar max-h-96">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-extrabold border-b border-slate-200 sticky top-0">
                <tr>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3 text-center">Visitors</th>
                  <th className="py-2.5 px-3 text-center">Page Views</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {traffic.map((t) => (
                  <tr key={t.date}>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{t.date}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-blue-700">{t.visitors}</td>
                    <td className="py-2.5 px-3 text-center font-extrabold text-[#0F2A4A]">{t.pageViews}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
