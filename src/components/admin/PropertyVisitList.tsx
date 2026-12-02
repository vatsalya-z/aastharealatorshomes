"use client";

import React from "react";
import Link from "next/link";
import type { PropertyVisitItem } from "@/lib/admin/propertyVisits";
import { IconClock, IconExternalLink, IconMapPin } from "@/components/Icons";
import { formatLeadDate } from "./leadUtils";

interface PropertyVisitListProps {
  visits: PropertyVisitItem[];
  emptyMessage?: string;
}

export function PropertyVisitList({
  visits,
  emptyMessage = "No property page visits recorded yet.",
}: PropertyVisitListProps) {
  if (visits.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 md:border-0 bg-white py-12 px-4 text-center space-y-2">
        <p className="text-base font-bold text-slate-800">{emptyMessage}</p>
        <p className="text-sm text-slate-500">
          Whenever a visitor views a property page, the property name and visit timestamp will appear here.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Native Card List (< 768px) */}
      <div className="block md:hidden space-y-3">
        {visits.map((visit) => (
          <article
            key={visit.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900 leading-snug truncate">
                  {visit.propertyName}
                </h3>
                {visit.location && (
                  <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5 truncate">
                    <IconMapPin className="h-3.5 w-3.5 text-[#D4A017] shrink-0" />
                    <span className="truncate">{visit.location}</span>
                  </p>
                )}
              </div>

              <Link
                href={visit.pageUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${visit.propertyName} page`}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              >
                <IconExternalLink className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-2 flex items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#0F2A4A]">
                <IconClock className="h-3.5 w-3.5 shrink-0" />
                <span>{formatLeadDate(visit.timestamp, true)}</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 font-bold text-blue-900 capitalize">
                {visit.device} • {visit.browser}
              </span>
              <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 font-bold text-amber-900">
                Via: {visit.referrer}
              </span>
            </div>
          </article>
        ))}
      </div>

      {/* Desktop Table (>= 768px) */}
      <div className="hidden md:block overflow-x-auto no-scrollbar">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-extrabold border-b border-slate-200">
            <tr>
              <th className="py-3 px-3">Property Name</th>
              <th className="py-3 px-3">Visited Date &amp; Time (IST)</th>
              <th className="py-3 px-3">Device &amp; Browser</th>
              <th className="py-3 px-3">Source / Referrer</th>
              <th className="py-3 px-3 text-right">Property Page</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visits.map((visit) => (
              <tr key={visit.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3 px-3">
                  <div className="font-bold text-slate-900">{visit.propertyName}</div>
                  {visit.location && (
                    <div className="text-xs text-slate-500 font-medium">{visit.location}</div>
                  )}
                </td>
                <td className="py-3 px-3 font-semibold text-[#0F2A4A] whitespace-nowrap">
                  {formatLeadDate(visit.timestamp, true)}
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-bold text-blue-900 capitalize">
                    {visit.device} • {visit.browser}
                  </span>
                </td>
                <td className="py-3 px-3 text-slate-700 font-medium whitespace-nowrap">
                  {visit.referrer}
                </td>
                <td className="py-3 px-3 text-right whitespace-nowrap">
                  <Link
                    href={visit.pageUrl}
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
  );
}
