"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  DashboardSummary,
  TrafficDataPoint,
  PropertyMetric,
  EnquiryRecord,
} from "@/lib/admin/types";
import { IconX, IconPhone, IconArrowRight, IconBuilding } from "@/components/Icons";

export default function AdminDashboardPage() {
  const [daysFilter, setDaysFilter] = useState<number>(7);
  const [trafficViewMode, setTrafficViewMode] = useState<"chart" | "table">("chart");
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [trafficChart, setTrafficChart] = useState<TrafficDataPoint[]>([]);
  const [topProperties, setTopProperties] = useState<PropertyMetric[]>([]);
  const [trafficSources, setTrafficSources] = useState<{ source: string; visitors: number; percentage: number }[]>([]);
  const [recentEnquiries, setRecentEnquiries] = useState<EnquiryRecord[]>([]);
  const [recentActivity, setRecentActivity] = useState<{ id: string; type: string; title: string; subtitle: string; time: string; badge: string }[]>([]);

  // Modal State for Viewing Enquiry Details
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRecord | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const res = await fetch(`/api/admin/dashboard?days=${daysFilter}`);
        if (!res.ok) throw new Error("Failed to load dashboard data");
        const data = await res.json();
        if (isMounted) {
          setSummary(data.summary);
          setTrafficChart(data.trafficChart || []);
          setTopProperties(data.topProperties || []);
          setTrafficSources(data.trafficSources || []);
          setRecentEnquiries(data.recentEnquiries || []);
          setRecentActivity(data.recentActivity || []);
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, [daysFilter]);

  // Aggregated traffic stats for selected period
  const trafficMetrics = React.useMemo(() => {
    if (!trafficChart.length) {
      return { totalViews: 0, totalVisitors: 0, avgViews: 0, peakViews: 0, peakDate: "--" };
    }
    const totalViews = trafficChart.reduce((sum, d) => sum + d.pageViews, 0);
    const totalVisitors = trafficChart.reduce((sum, d) => sum + d.visitors, 0);
    const avgViews = Math.round(totalViews / trafficChart.length);
    let peak = trafficChart[0];
    for (const d of trafficChart) {
      if (d.pageViews > (peak?.pageViews || 0)) {
        peak = d;
      }
    }
    return {
      totalViews,
      totalVisitors,
      avgViews,
      peakViews: peak?.pageViews || 0,
      peakDate: peak?.date || "--",
    };
  }, [trafficChart]);

  // Max value for scaling chart bars
  const maxTrafficViews = Math.max(...trafficChart.map((d) => d.pageViews), 5);

  const formatTrafficDate = (dateStr: string) => {
    try {
      const parts = dateStr.split("-");
      const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
      const month = d.toLocaleDateString("en-US", { month: "short" });
      const day = parts[2];
      return { weekday, day, month, full: `${weekday}, ${day} ${month} ${parts[0]}` };
    } catch {
      return { weekday: "", day: dateStr.slice(5), month: "", full: dateStr };
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "New":
        return "bg-amber-100 text-amber-800 border-amber-300";
      case "Contacted":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "Follow-up Required":
        return "bg-purple-100 text-purple-800 border-purple-300";
      case "Interested":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "Converted":
        return "bg-teal-100 text-teal-800 border-teal-300 font-extrabold";
      case "Closed":
        return "bg-slate-100 text-slate-700 border-slate-300";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* =================================================================== */}
      {/* 1. ANALYTICS SUMMARY CARDS */}
      {/* =================================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Total Visitors */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Website Visitors
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
              </svg>
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900">
              {summary ? summary.totalVisitors.toLocaleString() : "--"}
            </span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
              Today: {summary ? summary.todayVisitors : 0}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            Unique visitor sessions tracked
          </p>
        </div>

        {/* Card 2: Property Page Views */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Property Views
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
              <IconBuilding className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900">
              {summary ? summary.totalPropertyViews.toLocaleString() : "--"}
            </span>
            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
              Today: {summary ? summary.todayPropertyViews : 0}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            High-intent listing engagements
          </p>
        </div>

        {/* Card 3: Total Enquiries */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Leads &amp; Enquiries
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900">
              {summary ? summary.totalEnquiries.toLocaleString() : "--"}
            </span>
            <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
              Pending: {summary ? summary.pendingEnquiries : 0}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            Today: {summary ? summary.todayEnquiries : 0} new enquiries
          </p>
        </div>

        {/* Card 4: Conversion Rate */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Lead Conversion Rate
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                <polyline points="17 6 23 6 23 12" />
              </svg>
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold text-[#0F2A4A]">
              {summary ? `${summary.conversionRate}%` : "--"}
            </span>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
              Live Calc
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            Formula: (Total Enquiries / Visitors) * 100
          </p>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. DASHBOARD CHARTS: TRAFFIC & ENQUIRIES */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Website Traffic & Page Views Card */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs flex flex-col justify-between">
          {/* Header with Title, View Mode Switcher, and Days Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Website Traffic &amp; Page Views
                </h3>
                <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                  {trafficChart.length} Days Recorded
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Daily breakdown of page views and unique visitor traffic
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* View Mode Toggle: Chart vs Table */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setTrafficViewMode("chart")}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                    trafficViewMode === "chart"
                      ? "bg-white text-[#0F2A4A] shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  title="Show Visual Chart"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                    <path d="M18 20V10M12 20V4M6 20v-6" />
                  </svg>
                  Chart
                </button>
                <button
                  type="button"
                  onClick={() => setTrafficViewMode("table")}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                    trafficViewMode === "table"
                      ? "bg-white text-[#0F2A4A] shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  title="Show Full Data Table"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                    <path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18" />
                  </svg>
                  Full Table
                </button>
              </div>

              {/* Date Filters: 7, 30, 90 Days */}
              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                {[7, 30, 90].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDaysFilter(d)}
                    className={`rounded-md px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                      daysFilter === d
                        ? "bg-[#0F2A4A] text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {d}D
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Period Summary KPI Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 py-3 border-b border-slate-100 bg-slate-50/60 rounded-xl px-3 my-3">
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                Total Views
              </span>
              <p className="text-base sm:text-lg font-extrabold text-[#0F2A4A]">
                {trafficMetrics.totalViews.toLocaleString()}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                Unique Visitors
              </span>
              <p className="text-base sm:text-lg font-extrabold text-blue-600">
                {trafficMetrics.totalVisitors.toLocaleString()}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                Daily Average
              </span>
              <p className="text-base sm:text-lg font-extrabold text-emerald-700">
                {trafficMetrics.avgViews} <span className="text-xs font-semibold text-slate-500">/ day</span>
              </p>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                Peak Traffic
              </span>
              <p className="text-base sm:text-lg font-extrabold text-amber-700">
                {trafficMetrics.peakViews} <span className="text-xs font-semibold text-slate-500">({trafficMetrics.peakDate.slice(5)})</span>
              </p>
            </div>
          </div>

          {/* MAIN VIEW CONTENT */}
          {trafficViewMode === "chart" ? (
            <div className="flex-1 flex flex-col justify-end">
              {/* Visual Traffic Bar Chart */}
              <div className="admin-chart-scroll flex-1 min-h-[220px] max-h-[260px] flex items-end gap-1.5 sm:gap-3 overflow-x-auto pb-2 pt-6">
                {trafficChart.length === 0 ? (
                  <div className="w-full text-center py-12 text-xs text-slate-400">
                    No traffic events recorded for this timeframe.
                  </div>
                ) : (
                  trafficChart.map((item) => {
                    const heightPct = Math.max(Math.round((item.pageViews / maxTrafficViews) * 100), 10);
                    const visitorPct = Math.max(Math.round((item.visitors / maxTrafficViews) * 100), 6);
                    const dateInfo = formatTrafficDate(item.date);

                    return (
                      <div
                        key={item.date}
                        className={`flex flex-col items-center group relative cursor-pointer ${
                          daysFilter === 7 ? "flex-1 min-w-[44px]" : daysFilter === 30 ? "flex-1 min-w-[28px]" : "min-w-[20px]"
                        }`}
                      >
                        {/* Number Displayed on Top of the Bar */}
                        <span
                          className={`text-[10px] font-bold text-slate-700 mb-1 transition-opacity ${
                            item.pageViews === 0 ? "opacity-30" : "opacity-90 group-hover:text-blue-600"
                          } ${daysFilter === 90 ? "hidden group-hover:block" : ""}`}
                        >
                          {item.pageViews}
                        </span>

                        {/* Interactive Tooltip on Hover */}
                        <div className="absolute -top-16 z-30 hidden group-hover:flex flex-col items-center bg-slate-900 text-white text-xs font-semibold py-1.5 px-3 rounded-lg whitespace-nowrap shadow-xl pointer-events-none transition-all">
                          <span className="font-bold text-slate-200">{dateInfo.full}</span>
                          <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                            <span className="text-amber-300 font-bold">Views: {item.pageViews}</span>
                            <span className="text-slate-400">|</span>
                            <span className="text-sky-300 font-bold">Visitors: {item.visitors}</span>
                          </div>
                          {item.visitors > 0 && (
                            <span className="text-[10px] text-slate-400">
                              {(item.pageViews / item.visitors).toFixed(1)} views / visitor
                            </span>
                          )}
                        </div>

                        {/* Bars container */}
                        <div className="w-full h-36 bg-slate-100/70 rounded-t-lg flex items-end justify-center gap-1 p-1 hover:bg-slate-200/60 transition-colors">
                          {/* Visitors bar */}
                          <div
                            style={{ height: `${visitorPct}%` }}
                            className="w-1/2 bg-blue-500 rounded-t-sm transition-all group-hover:brightness-110"
                            title={`Visitors: ${item.visitors}`}
                          />
                          {/* Page views bar */}
                          <div
                            style={{ height: `${heightPct}%` }}
                            className="w-1/2 bg-[#0F2A4A] rounded-t-sm transition-all group-hover:bg-[#1A3F6D]"
                            title={`Page Views: ${item.pageViews}`}
                          />
                        </div>

                        {/* Date label at bottom */}
                        <div className="flex flex-col items-center mt-1 w-full text-center leading-tight">
                          {daysFilter === 7 ? (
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
                              <span className="text-[10px] font-bold text-slate-700 truncate w-full">
                                {dateInfo.day}
                              </span>
                              <span className="text-[9px] text-slate-400 uppercase">
                                {dateInfo.month}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {daysFilter > 7 && (
                <p className="text-[11px] text-slate-400 text-center mt-1">
                  ← Scroll horizontally to inspect earlier dates or switch to &quot;Full Table&quot; above →
                </p>
              )}
            </div>
          ) : (
            /* DETAILED DATA TABLE VIEW */
            <div className="mt-2 flex-1 flex flex-col min-h-[220px]">
              <div className="admin-chart-scroll overflow-y-auto max-h-[260px] rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider sticky top-0 z-10 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3 text-right">Page Views</th>
                      <th className="py-2.5 px-3 text-right">Unique Visitors</th>
                      <th className="py-2.5 px-3 text-right">Ratio</th>
                      <th className="py-2.5 px-3 text-center">Intensity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white font-medium text-slate-700">
                    {[...trafficChart].reverse().map((row) => {
                      const dateInfo = formatTrafficDate(row.date);
                      const ratio = row.visitors > 0 ? (row.pageViews / row.visitors).toFixed(1) : "0.0";
                      const isHigh = row.pageViews >= trafficMetrics.avgViews * 1.3;
                      const isQuiet = row.pageViews < trafficMetrics.avgViews * 0.7;

                      return (
                        <tr key={row.date} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2 px-3 font-semibold text-slate-900 whitespace-nowrap">
                            <span className="font-bold">{dateInfo.full}</span>
                            <span className="text-[10px] text-slate-400 block font-normal">
                              {row.date}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-[#0F2A4A] whitespace-nowrap">
                            {row.pageViews.toLocaleString()}
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-blue-600 whitespace-nowrap">
                            {row.visitors.toLocaleString()}
                          </td>
                          <td className="py-2 px-3 text-right text-slate-500 whitespace-nowrap">
                            {ratio}x
                          </td>
                          <td className="py-2 px-3 text-center whitespace-nowrap">
                            {isHigh ? (
                              <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                                High Traffic
                              </span>
                            ) : isQuiet ? (
                              <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                                Quiet
                              </span>
                            ) : (
                              <span className="inline-flex rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700 border border-blue-200">
                                Moderate
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Footer Legend */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-slate-600">
            <span className="text-[11px] text-slate-500">
              Showing {trafficChart.length} days of verified visit events
            </span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 font-bold">
                <span className="h-3 w-3 rounded-xs bg-[#0F2A4A]" /> Page Views
              </span>
              <span className="flex items-center gap-1.5 font-bold">
                <span className="h-3 w-3 rounded-xs bg-blue-500" /> Visitors
              </span>
            </div>
          </div>
        </div>

        {/* Traffic Sources Breakdown */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Traffic Acquisition Sources
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Where your potential buyers are coming from
            </p>

            <div className="mt-6 space-y-4">
              {trafficSources.map((source) => (
                <div key={source.source} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-800">{source.source}</span>
                    <span className="text-slate-600 font-mono">
                      {source.visitors} ({source.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${source.percentage}%` }}
                      className="h-full bg-gradient-to-r from-[#0F2A4A] to-[#D4A017] rounded-full transition-all"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 font-medium">
            Real-time HTTP referrers &amp; UTM campaign parameters.
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 3. MOST VIEWED PROPERTIES & RECENT ACTIVITY */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Most Viewed Properties */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Most Viewed Properties
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Top real-estate developments generating buyer interest
              </p>
            </div>
            <Link
              href="/admin/analytics"
              className="text-xs font-bold text-[#0F2A4A] hover:underline inline-flex items-center gap-1"
            >
              <span>View All</span>
              <IconArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {topProperties.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No property view events recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {topProperties.map((p, idx) => (
                <div key={p.slug} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-600">
                      #{idx + 1}
                    </span>
                    <div className="relative h-10 w-12 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                      <Image
                        src={p.image || "/images/properties/default-prop.jpg"}
                        alt={p.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {p.name}
                      </h4>
                      <p className="text-xs text-slate-500 truncate font-medium">
                        {p.location}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-extrabold text-slate-900">
                      {p.views} views
                    </div>
                    <div className="text-xs font-semibold text-emerald-700">
                      {p.enquiries} leads ({p.conversionRate}%)
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Activity Feed */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs">
          <div className="mb-4 pb-2 border-b border-slate-200">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Live Visitor &amp; Lead Events
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Real-time events stored in database
            </p>
          </div>

          {recentActivity.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No recent events logged yet.
            </div>
          ) : (
            <div className="space-y-3 max-h-[340px] overflow-y-auto no-scrollbar pr-1">
              {recentActivity.map((act) => (
                <div key={act.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[#0F2A4A]">
                        {act.badge}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 truncate">
                        {act.title}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-500 truncate font-medium mt-0.5">
                      {act.subtitle}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-slate-400 shrink-0">
                    {new Date(act.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* =================================================================== */}
      {/* 4. RECENT ENQUIRIES TABLE */}
      {/* =================================================================== */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Recent Customer Enquiries
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Latest leads submitted from website popups, contact forms, and property pages
            </p>
          </div>
          <Link
            href="/admin/enquiries"
            className="text-xs font-extrabold text-[#0F2A4A] hover:underline inline-flex items-center gap-1 rounded-xl bg-[#0F2A4A]/10 px-3 py-1.5"
          >
            <span>View All Enquiries</span>
            <IconArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {recentEnquiries.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            No customer enquiries submitted yet.
          </div>
        ) : (
          <>
            {/* Mobile Native Card View (visible on small screens) */}
            <div className="block sm:hidden divide-y divide-slate-100">
              {recentEnquiries.map((enq) => (
                <div
                  key={enq.id}
                  onClick={() => setSelectedEnquiry(enq)}
                  className="py-3.5 space-y-2.5 active:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-full bg-[#0F2A4A] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                        {enq.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm leading-tight">
                          {enq.name}
                        </div>
                        <div className="text-xs text-slate-500 font-medium">{enq.phone}</div>
                      </div>
                    </div>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border shrink-0 ${getStatusBadgeClass(enq.status)}`}>
                      {enq.status}
                    </span>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-2 text-xs flex items-center justify-between text-slate-700 border border-slate-100">
                    <span className="font-semibold truncate max-w-[200px]">
                      📍 {enq.propertyName || enq.propertySlug || "General Enquiry"}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(enq.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-0.5" onClick={(e) => e.stopPropagation()}>
                    <a
                      href={`tel:${enq.phone}`}
                      className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-[#0F2A4A] text-white text-xs font-bold active:scale-95 transition-all shadow-xs"
                    >
                      <IconPhone className="h-3 w-3" />
                      <span>Call</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSelectedEnquiry(enq)}
                      className="flex-1 flex items-center justify-center py-1.5 px-3 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-bold active:scale-95 transition-all shadow-2xs"
                    >
                      Details &rarr;
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View (hidden on small screens) */}
            <div className="hidden sm:block overflow-x-auto no-scrollbar">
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
                  {recentEnquiries.map((enq) => (
                    <tr key={enq.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-3 font-bold text-slate-900 whitespace-nowrap">
                        {enq.name}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-800">{enq.phone}</div>
                        {enq.email && <div className="text-xs text-slate-400">{enq.email}</div>}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-800 max-w-[180px] truncate">
                        {enq.propertyName || enq.propertySlug || "General Enquiry"}
                      </td>
                      <td className="py-3 px-3 text-slate-500 max-w-[140px] truncate font-medium">
                        {enq.source}
                      </td>
                      <td className="py-3 px-3 text-slate-500 font-mono text-xs whitespace-nowrap">
                        {new Date(enq.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusBadgeClass(enq.status)}`}>
                          {enq.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedEnquiry(enq)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-[#0F2A4A] hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          View Details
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
      {/* 5. ENQUIRY DETAILS MODAL */}
      {/* =================================================================== */}
      {selectedEnquiry && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn"
          onClick={() => setSelectedEnquiry(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-3xl bg-white border border-slate-200 p-6 shadow-2xl text-slate-900 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F2A4A]">
                  Lead Dossier • {selectedEnquiry.id}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {selectedEnquiry.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                <IconX className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50">
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase">Mobile Number</span>
                  <p className="font-extrabold text-slate-900 text-sm">{selectedEnquiry.phone}</p>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase">Email</span>
                  <p className="font-semibold text-slate-800 truncate">{selectedEnquiry.email || "Not provided"}</p>
                </div>
              </div>

              <div>
                <span className="text-xs font-bold text-slate-500 uppercase">Interested Property</span>
                <p className="font-bold text-slate-900 text-sm mt-0.5">
                  {selectedEnquiry.propertyName || selectedEnquiry.propertySlug || "General Portfolio"}
                </p>
              </div>

              <div>
                <span className="text-xs font-bold text-slate-500 uppercase">Message / Requirement</span>
                <p className="p-3 rounded-xl bg-slate-50 text-slate-700 font-medium leading-relaxed mt-0.5 border border-slate-100">
                  {selectedEnquiry.message}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <div>
                  <span className="font-bold">Source:</span> {selectedEnquiry.source}
                </div>
                <div>
                  <span className="font-bold">Submitted:</span> {new Date(selectedEnquiry.createdAt).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
              <a
                href={`tel:${selectedEnquiry.phone}`}
                className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 py-2 px-3 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <IconPhone className="h-3.5 w-3.5 text-slate-600" />
                <span>Call Client</span>
              </a>
              <Link
                href="/admin/enquiries"
                className="rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white py-2 px-4 text-xs font-bold"
              >
                Manage in Enquiries Desk &rarr;
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
