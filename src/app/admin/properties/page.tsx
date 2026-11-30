"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { PropertyMetric } from "@/lib/admin/types";
import { IconSearch, IconArrowRight } from "@/components/Icons";

export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState<PropertyMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("ALL");

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const res = await fetch("/api/admin/analytics?filter=30");
        if (!res.ok) throw new Error("Failed to load property data");
        const data = await res.json();
        if (isMounted) {
          setProperties(data.propertyMetrics || []);
          setLoading(false);
        }
      } catch (e) {
        console.error("Properties fetch error:", e);
        if (isMounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Extract cities
  const cities = Array.from(
    new Set(
      properties
        .map((p) => {
          const parts = (p.location || "").split(",");
          return parts[parts.length - 1]?.trim();
        })
        .filter(Boolean)
    )
  );

  const filtered = properties.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.location && p.location.toLowerCase().includes(search.toLowerCase()));
    const matchesCity =
      selectedCity === "ALL" || (p.location && p.location.toLowerCase().includes(selectedCity.toLowerCase()));
    return matchesSearch && matchesCity;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Property Portfolio Insights ({properties.length} Projects)
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Live engagement metrics, visitor views, and lead counts for all verified UP-RERA developments
          </p>
        </div>

        <Link
          href="/properties"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white px-3.5 py-2 text-xs font-bold shadow-xs transition-colors self-start sm:self-auto"
        >
          <span>View Public Directory</span>
          <IconArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Filter / Search Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by name, locality, or corridor..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
          >
            <option value="ALL">All Locations / Cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Properties Grid / Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-16 text-center text-xs text-slate-400">
            Loading property insights...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-400">
            No properties found matching your criteria.
          </div>
        ) : (
          <>
            {/* Mobile Native Card View (visible on < md screens) */}
            <div className="block md:hidden divide-y divide-slate-100">
              {filtered.map((p) => (
                <div key={p.slug} className="p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-14 w-18 rounded-xl overflow-hidden bg-slate-100 shrink-0 shadow-2xs">
                      <Image
                        src={p.image || "/images/properties/default-prop.jpg"}
                        alt={p.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-slate-900 truncate">
                        {p.name}
                      </h4>
                      <p className="text-xs text-slate-500 font-medium truncate">
                        {p.location}
                      </p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#0F2A4A]/10 text-[#0F2A4A]">
                        {p.conversionRate}% Conversion
                      </span>
                    </div>
                  </div>

                  {/* 3-Pill Metric Grid */}
                  <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-xl text-center border border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Views</span>
                      <span className="text-xs font-extrabold text-slate-900">{p.views.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Today</span>
                      <span className="text-xs font-bold text-indigo-700">+{p.todayViews}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Leads</span>
                      <span className="text-xs font-extrabold text-emerald-700">{p.enquiries}</span>
                    </div>
                  </div>

                  {/* Action Link */}
                  <Link
                    href={`/properties/${p.slug}`}
                    target="_blank"
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 py-2 text-xs font-bold text-slate-700 shadow-2xs active:scale-95 transition-all"
                  >
                    <span>View Public Page</span>
                    <IconArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>

            {/* Desktop Table View (hidden on mobile, visible on md+) */}
            <div className="hidden md:block overflow-x-auto no-scrollbar">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-extrabold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3">Project</th>
                    <th className="py-3 px-3 text-center">Total Views</th>
                    <th className="py-3 px-3 text-center">Today Views</th>
                    <th className="py-3 px-3 text-center">Enquiries Received</th>
                    <th className="py-3 px-3 text-center">Conversion Rate</th>
                    <th className="py-3 px-3 text-right">Public Page</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((p) => (
                    <tr key={p.slug} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-16 rounded-xl overflow-hidden bg-slate-100 shrink-0">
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
                            <p className="text-xs text-slate-500 font-medium truncate">
                              {p.location}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center font-extrabold text-slate-900">
                        {p.views.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-indigo-700">
                        {p.todayViews}
                      </td>
                      <td className="py-3 px-3 text-center font-extrabold text-emerald-700">
                        {p.enquiries}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-[#0F2A4A]/10 text-[#0F2A4A]">
                          {p.conversionRate}%
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Link
                          href={`/properties/${p.slug}`}
                          target="_blank"
                          className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 shadow-2xs inline-flex items-center gap-1"
                        >
                          <span>Open &rarr;</span>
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
    </div>
  );
}
