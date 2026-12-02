"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { IconBuilding, IconClock, IconDownload, IconExternalLink, IconMail, IconX } from "@/components/Icons";

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

function SidebarNavLinks({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");

  const [newCount, setNewCount] = useState(0);
  const [followUpCount, setFollowUpCount] = useState(0);

  useEffect(() => {
    let isMounted = true;
    async function loadCounts() {
      try {
        const res = await fetch("/api/admin/enquiries");
        if (!res.ok) return;
        const data = await res.json();
        if (isMounted && Array.isArray(data.enquiries)) {
          setNewCount(
            data.enquiries.filter((e: { status?: string }) => e.status === "New").length
          );
          setFollowUpCount(
            data.enquiries.filter(
              (e: { status?: string }) => e.status === "Follow-up Required"
            ).length
          );
        }
      } catch {
        // Ignore silent badge refresh failures
      }
    }
    loadCounts();
    return () => {
      isMounted = false;
    };
  }, [pathname, statusParam]);

  const navItems = [
    {
      label: "Dashboard",
      href: "/admin/dashboard",
      active: pathname === "/admin/dashboard",
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      label: "Leads & Enquiries",
      href: "/admin/enquiries",
      active: pathname.startsWith("/admin/enquiries") && statusParam !== "Follow-up Required",
      badge: newCount > 0 ? String(newCount) : undefined,
      badgeColor: "bg-amber-400 text-slate-900",
      icon: <IconMail className="h-4 w-4" />,
    },
    {
      label: "Follow-ups",
      href: "/admin/enquiries?status=Follow-up+Required",
      active: pathname.startsWith("/admin/enquiries") && statusParam === "Follow-up Required",
      badge: followUpCount > 0 ? String(followUpCount) : undefined,
      badgeColor: "bg-purple-200 text-purple-900",
      icon: <IconClock className="h-4 w-4" />,
    },
    {
      label: "Reports (CSV)",
      href: "/admin/reports",
      active: pathname.startsWith("/admin/reports"),
      icon: <IconDownload className="h-4 w-4" />,
    },
    {
      label: "Property Visits",
      href: "/admin/property-visits",
      active: pathname.startsWith("/admin/property-visits"),
      icon: <IconBuilding className="h-4 w-4" />,
    },
  ];

  return (
    <nav aria-label="Admin Navigation" className="p-3 space-y-1.5">
      <span className="px-3 pt-2 pb-1 text-xs font-bold uppercase tracking-wider text-slate-400 block">
        Leads CRM Desk
      </span>

      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          onClick={() => {
            if (typeof window !== "undefined" && window.innerWidth < 1024) onClose();
          }}
          className={`flex items-center justify-between rounded-xl px-3.5 min-h-[44px] py-2.5 text-sm font-semibold transition-colors ${
            item.active
              ? "bg-white text-[#0F2A4A] shadow-md font-bold"
              : "text-slate-200 hover:bg-white/10 hover:text-white"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className={item.active ? "text-[#0F2A4A]" : "text-amber-300/90"}>
              {item.icon}
            </span>
            <span>{item.label}</span>
          </div>

          {item.badge && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                item.badgeColor || "bg-amber-400 text-slate-900"
              }`}
            >
              {item.badge}
            </span>
          )}
        </Link>
      ))}

      <div className="pt-3 mt-3 border-t border-white/10 lg:hidden">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClose}
          className="flex items-center justify-between rounded-xl px-3.5 min-h-[44px] py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
        >
          <div className="flex items-center gap-3">
            <IconExternalLink className="h-4 w-4 text-amber-300/90" />
            <span>View Public Website</span>
          </div>
        </Link>
      </div>
    </nav>
  );
}

export function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  const router = useRouter();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch (e) {
      console.error("Logout failed:", e);
    }
  };

  return (
    <>
      {/* Mobile / Tablet Drawer Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Fixed Desktop Sidebar + Mobile Hamburger Drawer */}
      <aside
        aria-label="CRM Sidebar"
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 max-w-[85vw] lg:w-64 lg:max-w-none bg-[#0F2A4A] text-white flex flex-col justify-between transition-transform duration-200 ease-out lg:translate-x-0 ${
          isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Header Brand */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
            <Link href="/admin/dashboard" onClick={onClose} className="flex items-center">
              <Image
                src="/images/logo-light.png"
                alt="Aastha Realators Homes"
                width={170}
                height={39}
                className="h-8 w-auto object-contain"
                priority
              />
            </Link>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            >
              <IconX className="h-4 w-4" />
            </button>
          </div>

          <Suspense fallback={<div className="p-4 text-xs text-slate-300">Loading menu...</div>}>
            <SidebarNavLinks onClose={onClose} />
          </Suspense>
        </div>

        {/* Footer Admin User & Logout */}
        <div className="p-3 border-t border-white/10 bg-black/20 safe-bottom">
          <div className="flex items-center justify-between px-2 py-1.5 mb-2">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-full bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-xs font-bold text-amber-300">
                AD
              </div>
              <div className="overflow-hidden">
                <span className="text-sm font-bold text-white block truncate">
                  Admin Officer
                </span>
                <span className="text-xs text-emerald-400 font-medium block">
                  ● Authenticated
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white py-2.5 text-sm font-bold transition-colors cursor-pointer"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
