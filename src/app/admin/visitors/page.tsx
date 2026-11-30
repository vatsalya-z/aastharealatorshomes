"use client";

import React, { useState, useEffect } from "react";

interface VisitorSession {
  sessionId: string;
  firstSeen: string;
  lastSeen: string;
  pageViews: number;
  device: string;
  referrer?: string | null;
}

export default function AdminVisitorsPage() {
  const [filterPeriod, setFilterPeriod] = useState("30");
  const [deviceFilter, setDeviceFilter] = useState("ALL");

  const [topPages, setTopPages] = useState<{ url: string; views: number }[]>([]);
  const [trafficSources, setTrafficSources] = useState<{ source: string; visitors: number; percentage: number }[]>([]);
  const [deviceDist, setDeviceDist] = useState<{ device: string; count: number; percentage: number }[]>([]);
  const [sessions, setSessions] = useState<VisitorSession[]>([]);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const res = await fetch(`/api/admin/analytics?filter=${filterPeriod}`);
        if (!res.ok) throw new Error("Failed to load visitor analytics");
        const data = await res.json();
        if (isMounted) {
          setTopPages(data.topPages || []);
          setTrafficSources(data.trafficSources || []);
          setDeviceDist(data.deviceDistribution || []);
          setSessions(data.sessions || []);
        }
      } catch (e) {
        console.error("Visitors fetch error:", e);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, [filterPeriod]);

  const filteredSessions = sessions.filter((s) => {
    if (deviceFilter === "ALL") return true;
    return s.device?.toLowerCase() === deviceFilter.toLowerCase();
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Website Visitors &amp; Traffic Intelligence
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Anonymous visitor tracking, device categorization, top URL traffic, and referrers
          </p>
        </div>

        {/* Date Filter Pills */}
        <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-xl shadow-2xs self-start sm:self-auto overflow-x-auto no-scrollbar">
          {[
            { id: "1", label: "Today" },
            { id: "7", label: "7 Days" },
            { id: "30", label: "30 Days" },
            { id: "90", label: "90 Days" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilterPeriod(item.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterPeriod === item.id
                  ? "bg-[#0F2A4A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid: Traffic Sources & Device Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Device Category Distribution */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-extrabold text-slate-900 mb-1">
            Device Category Distribution
          </h3>
          <p className="text-xs text-slate-500 font-medium mb-4">
            Audience split across smartphone, tablet, and workstation displays
          </p>

          <div className="space-y-3.5">
            {deviceDist.map((d) => (
              <div key={d.device} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-800">{d.device}</span>
                  <span className="text-slate-600 font-mono">
                    {d.count} ({d.percentage}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${d.percentage}%` }}
                    className="h-full bg-[#0F2A4A] rounded-full transition-all"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Traffic Sources */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-extrabold text-slate-900 mb-1">
            Acquisition Sources
          </h3>
          <p className="text-xs text-slate-500 font-medium mb-4">
            Visitor arrival channels and campaigns
          </p>

          <div className="space-y-3.5">
            {trafficSources.map((s) => (
              <div key={s.source} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-800">{s.source}</span>
                  <span className="text-slate-600 font-mono">
                    {s.visitors} ({s.percentage}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${s.percentage}%` }}
                    className="h-full bg-gradient-to-r from-amber-400 to-[#D4A017] rounded-full transition-all"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Most Visited Pages Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-extrabold text-slate-900 mb-1">
          Most Visited Website URLs
        </h3>
        <p className="text-xs text-slate-500 font-medium mb-4">
          Top engaged pages across landing pages, property brochures, and tools
        </p>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-extrabold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Page Route</th>
                <th className="py-2.5 px-3 text-right">Total Hits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {topPages.map((p, idx) => (
                <tr key={p.url} className="hover:bg-slate-50 transition-colors">
                  <td className="py-2.5 px-3 font-mono text-slate-900 font-bold">
                    <span className="text-slate-400 mr-2">#{idx + 1}</span>
                    {p.url}
                  </td>
                  <td className="py-2.5 px-3 text-right font-extrabold text-[#0F2A4A]">
                    {p.views.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Anonymous Visitor Sessions */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Recent Visitor Sessions ({filteredSessions.length})
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Privacy-safe anonymous session identifiers with interaction counters
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            {["ALL", "Mobile", "Desktop"].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDeviceFilter(d)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                  deviceFilter === d ? "bg-white text-[#0F2A4A] shadow-xs" : "text-slate-600"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {filteredSessions.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No visitor sessions recorded yet.
          </div>
        ) : (
          <>
            {/* Mobile Native Card View (visible on < sm screens) */}
            <div className="block sm:hidden divide-y divide-slate-100">
              {filteredSessions.map((s) => (
                <div key={s.sessionId} className="py-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-700 font-bold bg-slate-100 px-2 py-0.5 rounded-md">
                      {s.sessionId}
                    </span>
                    <span className="font-mono text-slate-400 text-[11px]">
                      {new Date(s.lastSeen).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="font-bold text-slate-900 capitalize">
                      📱 {s.device || "Desktop"}
                    </span>
                    <span className="font-extrabold text-[#0F2A4A] bg-[#0F2A4A]/10 px-2 py-0.5 rounded-full text-[11px]">
                      {s.pageViews} hits
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    Via: {s.referrer || "Direct Navigation"}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View (hidden on small screens) */}
            <div className="hidden sm:block overflow-x-auto no-scrollbar">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-extrabold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Session Hash</th>
                    <th className="py-2.5 px-3">Device Category</th>
                    <th className="py-2.5 px-3 text-center">Interactions</th>
                    <th className="py-2.5 px-3">Referrer</th>
                    <th className="py-2.5 px-3 text-right">Last Interaction</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSessions.map((s) => (
                    <tr key={s.sessionId} className="hover:bg-slate-50 transition-colors">
                      <td className="py-2.5 px-3 font-mono text-xs text-slate-700 font-bold">
                        {s.sessionId}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-900 capitalize">
                        {s.device || "Desktop"}
                      </td>
                      <td className="py-2.5 px-3 text-center font-extrabold text-[#0F2A4A]">
                        {s.pageViews} hits
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 max-w-[180px] truncate text-xs">
                        {s.referrer || "Direct Navigation"}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-500 text-xs">
                        {new Date(s.lastSeen).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
