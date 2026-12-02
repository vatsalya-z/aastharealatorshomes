"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { PropertyVisitsReport } from "@/lib/admin/propertyVisits";
import { IconBuilding, IconClock, IconExternalLink, IconMapPin, IconSearch, IconX } from "@/components/Icons";
import { PropertyVisitList } from "@/components/admin/PropertyVisitList";
import { formatLeadDate } from "@/components/admin/leadUtils";

const PAGE_SIZE = 20;

interface PropertyVisitsClientProps {
  report: PropertyVisitsReport;
  todayIST: string;
}

export function PropertyVisitsClient({ report, todayIST }: PropertyVisitsClientProps) {
  const [viewMode, setViewMode] = useState<"timeline" | "summary">("timeline");
  const [search, setSearch] = useState("");
  const [propertyFilter, setPropertyFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState<"ALL" | "TODAY" | "7D">("ALL");
  const [deviceFilter, setDeviceFilter] = useState("ALL");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const propertyOptions = useMemo(() => {
    return report.propertySummary.map((p) => ({
      slug: p.propertySlug,
      name: p.propertyName,
    }));
  }, [report.propertySummary]);

  const sevenDaysAgoISO = useMemo(() => {
    const parts = todayIST.split("-").map((n) => parseInt(n, 10));
    const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    d.setUTCDate(d.getUTCDate() - 6);
    return d.toISOString().split("T")[0];
  }, [todayIST]);

  const filteredVisits = useMemo(() => {
    const q = search.trim().toLowerCase();
    return report.visits.filter((v) => {
      if (q) {
        const matchesSearch =
          v.propertyName.toLowerCase().includes(q) ||
          v.location.toLowerCase().includes(q) ||
          v.referrer.toLowerCase().includes(q);
        if (!matchesSearch) return false;
      }
      if (propertyFilter !== "ALL" && v.propertySlug !== propertyFilter) {
        return false;
      }
      if (deviceFilter !== "ALL" && v.device.toLowerCase() !== deviceFilter.toLowerCase()) {
        return false;
      }
      if (dateFilter === "TODAY" && v.istDate !== todayIST) {
        return false;
      }
      if (dateFilter === "7D" && v.istDate < sevenDaysAgoISO) {
        return false;
      }
      return true;
    });
  }, [report.visits, search, propertyFilter, deviceFilter, dateFilter, todayIST, sevenDaysAgoISO]);

  const filteredSummary = useMemo(() => {
    const q = search.trim().toLowerCase();
    return report.propertySummary.filter((item) => {
      if (propertyFilter !== "ALL" && item.propertySlug !== propertyFilter) return false;
      if (dateFilter === "TODAY" && item.todayViews === 0) return false;
      if (!q) return true;
      return (
        item.propertyName.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });
  }, [report.propertySummary, search, propertyFilter, dateFilter]);

  const visibleVisits = filteredVisits.slice(0, visibleCount);
  const hasMoreVisits = visibleCount < filteredVisits.length;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
            Property Page Visits ({report.totalVisits.toLocaleString()})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Real-time log of which property page was visited, when, and from which device
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 shadow-2xs self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("timeline")}
            className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              viewMode === "timeline"
                ? "bg-[#0F2A4A] text-white"
                : "bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            Visit Timeline
          </button>
          <button
            type="button"
            onClick={() => setViewMode("summary")}
            className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              viewMode === "summary"
                ? "bg-[#0F2A4A] text-white"
                : "bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            By Property
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Today&apos;s Visits
          </span>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-[#0F2A4A]">
              {report.todayVisits.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
              IST Today
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            Property page visits today
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Total Property Visits
          </span>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900">
              {report.totalVisits.toLocaleString()}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            Recorded property views
          </p>
        </div>

        <div className="col-span-2 md:col-span-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Properties Visited Today
          </span>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900">
              {report.uniquePropertiesToday}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-[#D4A017]">
              <IconBuilding className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            Unique properties viewed today
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <input
              type="search"
              enterKeyHint="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search by property name, location, or source..."
              aria-label="Search property visits"
              className="w-full min-h-[44px] pl-9 pr-9 py-2 rounded-xl border border-slate-300 bg-slate-50 text-base md:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <IconX className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <label htmlFor="visit-property-filter" className="sr-only">
              Filter by property
            </label>
            <select
              id="visit-property-filter"
              value={propertyFilter}
              onChange={(e) => {
                setPropertyFilter(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="w-full min-h-[44px] py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-base md:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
            >
              <option value="ALL">All Properties</option>
              {propertyOptions.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="visit-date-filter" className="sr-only">
              Filter by date
            </label>
            <select
              id="visit-date-filter"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value as "ALL" | "TODAY" | "7D");
                setVisibleCount(PAGE_SIZE);
              }}
              className="w-full min-h-[44px] py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-base md:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
            >
              <option value="ALL">All Dates</option>
              <option value="TODAY">Today Only</option>
              <option value="7D">Last 7 Days</option>
            </select>
          </div>

          {viewMode === "timeline" && (
            <div className="md:col-span-2">
              <label htmlFor="visit-device-filter" className="sr-only">
                Filter by device
              </label>
              <select
                id="visit-device-filter"
                value={deviceFilter}
                onChange={(e) => {
                  setDeviceFilter(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="w-full min-h-[44px] py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-base md:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
              >
                <option value="ALL">All Devices</option>
                <option value="mobile">Mobile</option>
                <option value="desktop">Desktop</option>
                <option value="tablet">Tablet</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      {viewMode === "timeline" ? (
        <div className="space-y-3 md:rounded-2xl md:border md:border-slate-200 md:bg-white md:p-5 md:shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              Latest Visit Logs ({filteredVisits.length})
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              Newest first
            </span>
          </div>

          <PropertyVisitList visits={visibleVisits} />

          {hasMoreVisits && (
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="w-full sm:w-auto min-h-[44px] rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white px-5 py-2 text-sm font-bold cursor-pointer"
              >
                Load More Visits ({filteredVisits.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3 md:rounded-2xl md:border md:border-slate-200 md:bg-white md:p-5 md:shadow-xs">
          <h3 className="text-base font-bold text-slate-900">
            Property-wise Visit Summary ({filteredSummary.length})
          </h3>

          {filteredSummary.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 md:border-0 bg-white py-12 px-4 text-center">
              <p className="text-base font-bold text-slate-800">
                No property visits match the selected filters.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Summary Cards */}
              <div className="block md:hidden space-y-3">
                {filteredSummary.map((item) => (
                  <article
                    key={item.propertySlug}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-base font-bold text-slate-900 truncate">
                          {item.propertyName}
                        </h4>
                        {item.location && (
                          <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5 truncate">
                            <IconMapPin className="h-3.5 w-3.5 text-[#D4A017] shrink-0" />
                            <span className="truncate">{item.location}</span>
                          </p>
                        )}
                      </div>
                      <Link
                        href={`/properties/${item.propertySlug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${item.propertyName}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700"
                      >
                        <IconExternalLink className="h-4 w-4" />
                      </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 border border-slate-100 p-2.5 text-center">
                      <div>
                        <span className="text-[11px] font-bold text-slate-500 uppercase block">
                          Today Views
                        </span>
                        <span className="text-base font-extrabold text-emerald-700">
                          {item.todayViews}
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] font-bold text-slate-500 uppercase block">
                          Total Views
                        </span>
                        <span className="text-base font-extrabold text-[#0F2A4A]">
                          {item.totalViews.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                      <IconClock className="h-3.5 w-3.5 text-[#0F2A4A] shrink-0" />
                      <span>Last visit: {formatLeadDate(item.lastVisitedAt, true)}</span>
                    </div>
                  </article>
                ))}
              </div>

              {/* Desktop Summary Table */}
              <div className="hidden md:block overflow-x-auto no-scrollbar">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-extrabold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-3">Property Name</th>
                      <th className="py-3 px-3 text-center">Today Visits</th>
                      <th className="py-3 px-3 text-center">Total Visits</th>
                      <th className="py-3 px-3">Last Visited On (IST)</th>
                      <th className="py-3 px-3 text-right">Page</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredSummary.map((item) => (
                      <tr key={item.propertySlug} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3">
                          <div className="font-bold text-slate-900">{item.propertyName}</div>
                          {item.location && (
                            <div className="text-xs text-slate-500">{item.location}</div>
                          )}
                        </td>
                        <td className="py-3 px-3 text-center font-extrabold text-emerald-700">
                          {item.todayViews}
                        </td>
                        <td className="py-3 px-3 text-center font-extrabold text-[#0F2A4A]">
                          {item.totalViews.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-700 whitespace-nowrap">
                          {formatLeadDate(item.lastVisitedAt, true)}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <Link
                            href={`/properties/${item.propertySlug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-[#0F2A4A]"
                          >
                            <span>Open</span>
                            <IconExternalLink className="h-3 w-3" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
