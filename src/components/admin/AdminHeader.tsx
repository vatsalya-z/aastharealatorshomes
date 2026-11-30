"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface AdminHeaderProps {
  onToggleSidebar: () => void;
}

export function AdminHeader({ onToggleSidebar }: AdminHeaderProps) {
  const pathname = usePathname();
  const [istDateString, setIstDateString] = useState("");

  useEffect(() => {
    try {
      const formatted = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date());
      setIstDateString(formatted);
    } catch {
      setIstDateString(new Date().toDateString());
    }
  }, []);

  const getPageTitle = (path: string): string => {
    if (path.includes("/enquiries")) return "Customer Enquiries & Leads";
    if (path.includes("/analytics")) return "Property Performance & Analytics";
    if (path.includes("/visitors")) return "Website Traffic & Visitor Insights";
    if (path.includes("/properties")) return "Property Database & Portfolio Insights";
    if (path.includes("/reports")) return "Business Reports & CSV Exports";
    if (path.includes("/settings")) return "CRM System Settings";
    return "Executive Dashboard";
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between shadow-2xs">
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
          aria-label="Toggle Navigation Drawer"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
            {getPageTitle(pathname)}
          </h1>
          <div className="hidden sm:flex items-center gap-2 text-xs sm:text-sm text-slate-500 font-medium">
            <span>Aastha Realators Homes CRM</span>
            <span>•</span>
            <span className="text-[#0F2A4A] font-bold">{istDateString || "Today"} (IST)</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Direct Link to Public Website */}
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors shadow-2xs"
        >
          <svg className="h-4 w-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
          <span className="hidden sm:inline">View Public Website</span>
          <span className="sm:hidden">Website</span>
        </Link>
      </div>
    </header>
  );
}
