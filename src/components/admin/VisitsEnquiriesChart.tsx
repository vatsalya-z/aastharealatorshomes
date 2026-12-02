"use client";

import React, { useMemo, useState } from "react";
import type { DailyVisitsAndEnquiriesData } from "@/lib/admin/propertyVisits";
import { IconFilter } from "@/components/Icons";

interface VisitsEnquiriesChartProps {
  data: DailyVisitsAndEnquiriesData;
}

type RangePreset = "7" | "30" | "90" | "custom";
type MetricMode = "both" | "visits" | "enquiries";

function formatShortDate(dateStr: string) {
  try {
    const [y, m, d] = dateStr.split("-").map((n) => parseInt(n, 10));
    const dt = new Date(y, m - 1, d);
    return {
      weekday: dt.toLocaleDateString("en-IN", { weekday: "short" }),
      day: String(d),
      month: dt.toLocaleDateString("en-IN", { month: "short" }),
      full: dt.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    };
  } catch {
    return { weekday: "", day: dateStr.slice(5), month: "", full: dateStr };
  }
}

export function VisitsEnquiriesChart({ data }: VisitsEnquiriesChartProps) {
  const defaultStart = data.dates[Math.max(0, data.dates.length - 14)] || "";
  const defaultEnd = data.dates[data.dates.length - 1] || "";

  const [rangePreset, setRangePreset] = useState<RangePreset>("7");
  const [customFrom, setCustomFrom] = useState(defaultStart);
  const [customTo, setCustomTo] = useState(defaultEnd);
  const [selectedProperty, setSelectedProperty] = useState("ALL");
  const [metricMode, setMetricMode] = useState<MetricMode>("both");
  const [viewMode, setViewMode] = useState<"chart" | "table">("chart");
  const [selectedDate, setSelectedDate] = useState<string | null>(defaultEnd || null);

  const visibleDates = useMemo(() => {
    if (rangePreset === "custom") {
      return data.dates.filter((d) => {
        if (customFrom && d < customFrom) return false;
        if (customTo && d > customTo) return false;
        return true;
      });
    }
    const count = parseInt(rangePreset, 10) || 7;
    return data.dates.slice(-count);
  }, [data.dates, rangePreset, customFrom, customTo]);

  const series = useMemo(() => {
    const byDate = new Map<string, { visits: number; enquiries: number }>();
    for (const d of visibleDates) {
      byDate.set(d, { visits: 0, enquiries: 0 });
    }

    for (const entry of data.entries) {
      if (selectedProperty !== "ALL" && entry.propertySlug !== selectedProperty) continue;
      const bucket = byDate.get(entry.date);
      if (bucket) {
        bucket.visits += entry.visits;
        bucket.enquiries += entry.enquiries;
      }
    }

    return visibleDates.map((date) => {
      const val = byDate.get(date) || { visits: 0, enquiries: 0 };
      return { date, visits: val.visits, enquiries: val.enquiries };
    });
  }, [visibleDates, data.entries, selectedProperty]);

  const summary = useMemo(() => {
    let totalVisits = 0;
    let totalEnquiries = 0;
    let peakVisits = 0;
    let peakDate = "--";

    for (const row of series) {
      totalVisits += row.visits;
      totalEnquiries += row.enquiries;
      if (row.visits >= peakVisits) {
        peakVisits = row.visits;
        peakDate = row.date;
      }
    }

    const avgVisits = series.length > 0 ? Math.round(totalVisits / series.length) : 0;
    return { totalVisits, totalEnquiries, peakVisits, peakDate, avgVisits };
  }, [series]);

  const maxBarValue = useMemo(() => {
    let max = 1;
    for (const row of series) {
      if (metricMode !== "enquiries" && row.visits > max) max = row.visits;
      if (metricMode !== "visits" && row.enquiries > max) max = row.enquiries;
    }
    return max;
  }, [series, metricMode]);

  const activeDayData =
    series.find((s) => s.date === selectedDate) || series[series.length - 1] || null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs space-y-4 overflow-hidden">
      {/* Header + View Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Property Visits &amp; Enquiries Trend
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Date-wise comparison of property page visits and customer enquiries
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Chart vs Daily Log Toggle */}
          <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode("chart")}
              className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                viewMode === "chart"
                  ? "bg-[#0F2A4A] text-white shadow-2xs"
                  : "bg-transparent text-slate-700 hover:text-slate-900"
              }`}
            >
              Chart
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-[#0F2A4A] text-white shadow-2xs"
                  : "bg-transparent text-slate-700 hover:text-slate-900"
              }`}
            >
              Daily Log
            </button>
          </div>

          {/* Date Range Pills */}
          <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1 border border-slate-200">
            {(
              [
                { id: "7", label: "7D" },
                { id: "30", label: "30D" },
                { id: "90", label: "90D" },
                { id: "custom", label: "Custom" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRangePreset(item.id)}
                className={`min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  rangePreset === item.id
                    ? "bg-[#0F2A4A] text-white shadow-2xs"
                    : "bg-transparent text-slate-700 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filters Row: Property Filter + Metric Filter + Optional Custom Date Range */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-5">
          <label
            htmlFor="chart-property-filter"
            className="flex items-center gap-1.5 text-xs font-bold text-slate-600 uppercase tracking-wider mb-1"
          >
            <IconFilter className="h-3.5 w-3.5 text-[#0F2A4A]" />
            <span>Filter by Property</span>
          </label>
          <select
            id="chart-property-filter"
            value={selectedProperty}
            onChange={(e) => setSelectedProperty(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-base md:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
          >
            <option value="ALL">All Properties</option>
            {data.properties.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          {rangePreset === "custom" && (
            <div className="grid grid-cols-2 gap-2 flex-1">
              <div>
                <label
                  htmlFor="chart-from-date"
                  className="block text-xs font-bold text-slate-600 uppercase mb-1"
                >
                  From Date
                </label>
                <input
                  id="chart-from-date"
                  type="date"
                  value={customFrom}
                  max={customTo || defaultEnd}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-2.5 text-sm font-semibold text-slate-800"
                />
              </div>
              <div>
                <label
                  htmlFor="chart-to-date"
                  className="block text-xs font-bold text-slate-600 uppercase mb-1"
                >
                  To Date
                </label>
                <input
                  id="chart-to-date"
                  type="date"
                  value={customTo}
                  min={customFrom}
                  max={defaultEnd}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-2.5 text-sm font-semibold text-slate-800"
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-end">
            {(
              [
                { id: "both", label: "Both" },
                { id: "visits", label: "Visits Only" },
                { id: "enquiries", label: "Enquiries Only" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMetricMode(m.id)}
                className={`min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  metricMode === m.id
                    ? "bg-white text-[#0F2A4A] shadow-2xs border border-slate-200"
                    : "bg-transparent text-slate-600 hover:text-slate-900"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Period Summary Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-xl bg-slate-50 border border-slate-100 p-3">
        <div>
          <span className="text-[11px] font-bold text-slate-500 uppercase">
            Property Visits
          </span>
          <p className="text-lg font-extrabold text-[#0F2A4A]">
            {summary.totalVisits.toLocaleString()}
          </p>
        </div>
        <div>
          <span className="text-[11px] font-bold text-slate-500 uppercase">
            Enquiries
          </span>
          <p className="text-lg font-extrabold text-amber-700">
            {summary.totalEnquiries.toLocaleString()}
          </p>
        </div>
        <div>
          <span className="text-[11px] font-bold text-slate-500 uppercase">
            Daily Avg Visits
          </span>
          <p className="text-lg font-extrabold text-emerald-700">
            {summary.avgVisits}
            <span className="text-xs font-semibold text-slate-500"> / day</span>
          </p>
        </div>
        <div>
          <span className="text-[11px] font-bold text-slate-500 uppercase">
            Peak Day Visits
          </span>
          <p className="text-lg font-extrabold text-slate-900">
            {summary.peakVisits}
            {summary.peakDate !== "--" && (
              <span className="text-xs font-semibold text-slate-500 ml-1">
                ({summary.peakDate.slice(5)})
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Main Chart or Table */}
      {series.length === 0 ? (
        <div className="py-10 text-center text-sm font-medium text-slate-500">
          No data found for the selected date range.
        </div>
      ) : viewMode === "chart" ? (
        <div className="space-y-3">
          {/* Interactive Bar Chart */}
          <div className="admin-chart-scroll flex items-end gap-1.5 sm:gap-2.5 min-h-[210px] overflow-x-auto pb-2 pt-6">
            {series.map((item) => {
              const dateInfo = formatShortDate(item.date);
              const visitsHeight =
                item.visits > 0 ? Math.max(Math.round((item.visits / maxBarValue) * 100), 8) : 4;
              const enquiriesHeight =
                item.enquiries > 0
                  ? Math.max(Math.round((item.enquiries / maxBarValue) * 100), 8)
                  : 4;
              const isSelected = activeDayData?.date === item.date;

              return (
                <button
                  key={item.date}
                  type="button"
                  onClick={() => setSelectedDate(item.date)}
                  aria-label={`${dateInfo.full}: ${item.visits} property visits, ${item.enquiries} enquiries`}
                  className={`btn-unstyled group relative flex flex-col items-center cursor-pointer rounded-xl p-1 transition-colors ${
                    series.length <= 10
                      ? "flex-1 min-w-[42px]"
                      : series.length <= 35
                      ? "flex-1 min-w-[28px]"
                      : "min-w-[22px]"
                  } ${isSelected ? "bg-slate-100 ring-1 ring-[#0F2A4A]/30" : "hover:bg-slate-50"}`}
                >
                  {/* Values on top */}
                  {series.length <= 15 && (
                    <span className="text-[10px] font-bold text-slate-700 mb-1 whitespace-nowrap">
                      {metricMode === "both"
                        ? `${item.visits}/${item.enquiries}`
                        : metricMode === "visits"
                        ? item.visits
                        : item.enquiries}
                    </span>
                  )}

                  {/* Bars Container */}
                  <div className="w-full h-36 bg-slate-100/70 rounded-t-lg flex items-end justify-center gap-1 p-1">
                    {metricMode !== "enquiries" && (
                      <div
                        style={{ height: `${visitsHeight}%` }}
                        className={`rounded-t-sm transition-all ${
                          metricMode === "visits" ? "w-3/4" : "w-1/2"
                        } ${item.visits > 0 ? "bg-[#0F2A4A]" : "bg-slate-200"}`}
                        title={`Property Visits: ${item.visits}`}
                      />
                    )}
                    {metricMode !== "visits" && (
                      <div
                        style={{ height: `${enquiriesHeight}%` }}
                        className={`rounded-t-sm transition-all ${
                          metricMode === "enquiries" ? "w-3/4" : "w-1/2"
                        } ${item.enquiries > 0 ? "bg-[#D4A017]" : "bg-slate-200"}`}
                        title={`Enquiries: ${item.enquiries}`}
                      />
                    )}
                  </div>

                  {/* Date Label */}
                  <div className="flex flex-col items-center mt-1 leading-tight text-center">
                    {series.length <= 10 ? (
                      <>
                        <span className="text-[11px] font-bold text-slate-800">
                          {dateInfo.weekday}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {dateInfo.day} {dateInfo.month}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-[10px] font-bold text-slate-700">
                          {dateInfo.day}
                        </span>
                        <span className="text-[9px] text-slate-400 uppercase">
                          {dateInfo.month}
                        </span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Day Readout (Tap-friendly for Mobile & Desktop) */}
          {activeDayData && (
            <div className="rounded-xl bg-[#0F2A4A]/5 border border-[#0F2A4A]/15 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="font-bold text-slate-900">
                {formatShortDate(activeDayData.date).full}
              </span>
              <div className="flex items-center gap-4 font-bold">
                <span className="inline-flex items-center gap-1.5 text-[#0F2A4A]">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#0F2A4A]" />
                  Visits: {activeDayData.visits}
                </span>
                <span className="inline-flex items-center gap-1.5 text-amber-800">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#D4A017]" />
                  Enquiries: {activeDayData.enquiries}
                </span>
              </div>
            </div>
          )}

          {/* Legend */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
            <span>Showing {series.length} days • Tap any bar for daily breakdown</span>
            <div className="flex items-center gap-4">
              {metricMode !== "enquiries" && (
                <span className="flex items-center gap-1.5 font-bold">
                  <span className="h-3 w-3 rounded-xs bg-[#0F2A4A]" /> Property Visits
                </span>
              )}
              {metricMode !== "visits" && (
                <span className="flex items-center gap-1.5 font-bold">
                  <span className="h-3 w-3 rounded-xs bg-[#D4A017]" /> Enquiries
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Daily Log View (Cards on Mobile, Table on Desktop) */
        <>
          <div className="block md:hidden space-y-2 max-h-80 overflow-y-auto admin-chart-scroll pr-1">
            {[...series].reverse().map((row) => (
              <div
                key={row.date}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
              >
                <span className="font-bold text-slate-900">
                  {formatShortDate(row.date).full}
                </span>
                <div className="flex items-center gap-3 font-bold">
                  <span className="text-[#0F2A4A]">{row.visits} visits</span>
                  <span className="text-amber-800">{row.enquiries} leads</span>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block admin-chart-scroll overflow-y-auto max-h-72 rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-extrabold border-b border-slate-200 sticky top-0">
                <tr>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3 text-right">Property Visits</th>
                  <th className="py-2.5 px-3 text-right">Enquiries</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {[...series].reverse().map((row) => (
                  <tr key={row.date} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-semibold text-slate-900">
                      {formatShortDate(row.date).full}
                    </td>
                    <td className="py-2 px-3 text-right font-bold text-[#0F2A4A]">
                      {row.visits}
                    </td>
                    <td className="py-2 px-3 text-right font-bold text-amber-800">
                      {row.enquiries}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
