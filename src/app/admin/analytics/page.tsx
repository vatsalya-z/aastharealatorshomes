"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { PropertyMetric } from "@/lib/admin/types";
import { IconSearch, IconArrowRight } from "@/components/Icons";

export default function AdminAnalyticsPage() {
  const [filterPeriod, setFilterPeriod] = useState<string>("30");
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState<PropertyMetric[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const res = await fetch(`/api/admin/analytics?filter=${filterPeriod}`);
        if (!res.ok) throw new Error("Failed to load analytics");
        const data = await res.json();
        if (isMounted) {
          setProperties(data.propertyMetrics || []);
          setLoading(false);
        }
      } catch (e) {
        console.error("Analytics fetch error:", e);
        if (isMounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, [filterPeriod]);

  const filteredProperties = properties.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.location && p.location.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Property Performance Analytics
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Granular views, enquiry intent, popup interactions, and lead conversion rates per project
          </p>
        </div>

        {/* Date Filter Pills */}
        <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-xl shadow-2xs self-start sm:self-auto overflow-x-auto no-scrollbar">
          {[
            { id: "1", label: "Today" },
            { id: "7", label: "Last 7 Days" },
            { id: "30", label: "Last 30 Days" },
            { id: "90", label: "Last 90 Days" },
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

      {/* Filter / Search Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter properties by name or location..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A]"
          />
        </div>
        <span className="text-xs font-bold text-slate-500">
          Showing {filteredProperties.length} Properties
        </span>
      </div>

      {/* Property Analytics Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-16 text-center text-xs text-slate-400">
            Calculating property metrics...
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-400">
            No properties found matching your search.
          </div>
        ) : (
          <>
            {/* Mobile Native Card View (visible on < md screens) */}
            <div className="block md:hidden divide-y divide-slate-100">
              {filteredProperties.map((p) => (
                <div key={p.slug} className="p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-16 rounded-xl overflow-hidden bg-slate-100 shrink-0 shadow-2xs">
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

                  {/* 4-Stat Metric Grid */}
                  <div className="grid grid-cols-4 gap-1.5 bg-slate-50 p-2.5 rounded-xl text-center border border-slate-100">
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase font-bold block">Views</span>
                      <span className="text-xs font-extrabold text-slate-900">{p.views.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase font-bold block">Clicks</span>
                      <span className="text-xs font-bold text-amber-700">{p.enquiryClicks}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase font-bold block">Popups</span>
                      <span className="text-xs font-bold text-purple-700">{p.popupOpens}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase font-bold block">Leads</span>
                      <span className="text-xs font-extrabold text-emerald-700">{p.enquiries}</span>
                    </div>
                  </div>

                  {/* Action Link */}
                  <Link
                    href={`/properties/${p.slug}`}
                    target="_blank"
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 py-2 text-xs font-bold text-slate-700 shadow-2xs active:scale-95 transition-all"
                  >
                    <span>View Property Page</span>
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
                    <th className="py-3 px-3">Property Name</th>
                    <th className="py-3 px-3 text-center">Total Views</th>
                    <th className="py-3 px-3 text-center">Today Views</th>
                    <th className="py-3 px-3 text-center">Enquiry Clicks</th>
                    <th className="py-3 px-3 text-center">Popup Opens</th>
                    <th className="py-3 px-3 text-center">Leads Received</th>
                    <th className="py-3 px-3 text-center">Conversion Rate</th>
                    <th className="py-3 px-3 text-right">Public Page</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProperties.map((p) => (
                    <tr key={p.slug} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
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
                      </td>
                      <td className="py-3 px-3 text-center font-extrabold text-slate-900">
                        {p.views.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-indigo-700">
                        {p.todayViews}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-amber-700">
                        {p.enquiryClicks}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-purple-700">
                        {p.popupOpens}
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
                          <span>View</span>
                          <IconArrowRight className="h-3 w-3" />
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
