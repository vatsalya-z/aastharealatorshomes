"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { IconChevronLeft, IconExternalLink, IconMenu } from "@/components/Icons";

interface AdminHeaderProps {
  onToggleSidebar: () => void;
  isSidebarOpen?: boolean;
}

function AdminHeaderContent({ onToggleSidebar, isSidebarOpen = false }: AdminHeaderProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const [istDateString, setIstDateString] = useState("");

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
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
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const isFollowUpView =
    pathname.startsWith("/admin/enquiries") && statusParam === "Follow-up Required";
  const isDashboard = pathname === "/admin/dashboard";

  const getPageTitle = (): { mobile: string; desktop: string } => {
    if (isFollowUpView) {
      return { mobile: "Follow-up Leads", desktop: "Follow-up Required Leads" };
    }
    if (pathname.includes("/enquiries")) {
      return { mobile: "All Leads", desktop: "Customer Enquiries & Leads" };
    }
    if (pathname.includes("/reports")) {
      return { mobile: "Lead Reports", desktop: "Lead Reports & CSV Exports" };
    }
    if (pathname.includes("/property-visits")) {
      return { mobile: "Property Visits", desktop: "Property Page Visit Log" };
    }
    return { mobile: "Leads Dashboard", desktop: "Leads Dashboard" };
  };

  const title = getPageTitle();

  return (
    <header className="sticky top-0 z-30 min-h-[56px] sm:min-h-[64px] bg-white/95 backdrop-blur-md border-b border-slate-200 px-3.5 sm:px-6 pt-[max(0.625rem,env(safe-area-inset-top,0px))] pb-2.5 flex items-center justify-between gap-2 shadow-2xs">
      <div className="flex items-center gap-2.5 min-w-0">
        {/* Mobile: Back button on sub-pages, menu toggle on Dashboard */}
        {!isDashboard ? (
          <Link
            href="/admin/dashboard"
            aria-label="Back to Dashboard"
            className="md:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
          >
            <IconChevronLeft className="h-5 w-5" />
          </Link>
        ) : (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="md:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Open navigation menu"
          >
            <IconMenu className="h-5 w-5" />
          </button>
        )}

        {/* Tablet Hamburger Toggle (768px - 1023px) */}
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-expanded={isSidebarOpen}
          className="hidden md:flex lg:hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 cursor-pointer"
          aria-label="Toggle Navigation Menu"
        >
          <IconMenu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight truncate">
            <span className="md:hidden">{title.mobile}</span>
            <span className="hidden md:inline">{title.desktop}</span>
          </h1>
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span>Aastha Realators Homes CRM</span>
            <span>•</span>
            <span className="text-[#0F2A4A] font-bold">{istDateString || "Today"} (IST)</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Mobile: Single Contextual Action Button (white text on navy) */}
        {pathname.includes("/enquiries") ? (
          <Link
            href="/admin/reports"
            className="md:hidden inline-flex items-center justify-center min-h-[40px] rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] px-3.5 py-2 text-xs font-bold text-white shadow-2xs"
          >
            Export CSV
          </Link>
        ) : (
          <Link
            href="/admin/enquiries"
            className="md:hidden inline-flex items-center justify-center min-h-[40px] rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] px-3.5 py-2 text-xs font-bold text-white shadow-2xs"
          >
            All Leads
          </Link>
        )}

        {/* Desktop (>= 768px): Direct Link to Public Website */}
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors shadow-2xs"
        >
          <IconExternalLink className="h-4 w-4 text-slate-500" />
          <span>View Public Website</span>
        </Link>
      </div>
    </header>
  );
}

export function AdminHeader(props: AdminHeaderProps) {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white border-b border-slate-200 px-4 flex items-center">
          <span className="text-base font-bold text-slate-900">Aastha CRM</span>
        </header>
      }
    >
      <AdminHeaderContent {...props} />
    </Suspense>
  );
}
