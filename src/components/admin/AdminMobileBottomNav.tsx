"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconBuilding } from "@/components/Icons";

interface AdminMobileBottomNavProps {
  onOpenMenu: () => void;
  isMenuOpen: boolean;
}

export function AdminMobileBottomNav({ onOpenMenu, isMenuOpen }: AdminMobileBottomNavProps) {
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState<number>(0);

  useEffect(() => {
    let isMounted = true;
    async function checkPendingLeads() {
      try {
        const res = await fetch("/api/admin/enquiries");
        if (res.ok) {
          const data = await res.json();
          if (isMounted && Array.isArray(data.enquiries)) {
            const count = data.enquiries.filter(
              (e: { status?: string }) => e.status === "New"
            ).length;
            setUnreadCount(count);
          }
        }
      } catch {
        // Silent fail on background count
      }
    }
    checkPendingLeads();
    return () => {
      isMounted = false;
    };
  }, [pathname]);

  const navItems = [
    {
      label: "Dashboard",
      href: "/admin/dashboard",
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      label: "Enquiries",
      href: "/admin/enquiries",
      badge: unreadCount > 0 ? (unreadCount > 99 ? "99+" : unreadCount) : null,
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
          <polyline points="22,6 12,13 2,6" />
        </svg>
      ),
    },
    {
      label: "Analytics",
      href: "/admin/analytics",
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      ),
    },
    {
      label: "Properties",
      href: "/admin/properties",
      icon: <IconBuilding className="h-5 w-5" />,
    },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 lg:hidden px-2 py-1 shadow-lg safe-bottom"
    >
      <div className="grid grid-cols-5 items-center justify-between">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all relative ${
                isActive
                  ? "text-[#0F2A4A] font-bold"
                  : "text-slate-500 hover:text-slate-800 font-medium"
              }`}
            >
              <div className="relative">
                <span
                  className={`flex items-center justify-center transition-transform ${
                    isActive ? "scale-110 text-[#0F2A4A]" : ""
                  }`}
                >
                  {item.icon}
                </span>

                {item.badge && (
                  <span className="absolute -top-1.5 -right-3 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-amber-500 text-[10px] font-extrabold text-white shadow-xs animate-pulse">
                    {item.badge}
                  </span>
                )}
              </div>

              <span className="text-[10px] mt-0.5 tracking-tight truncate max-w-full">
                {item.label}
              </span>

              {isActive && (
                <span className="absolute bottom-0.5 h-1 w-6 rounded-full bg-[#0F2A4A]" />
              )}
            </Link>
          );
        })}

        {/* Menu Tab to open full Drawer */}
        <button
          type="button"
          onClick={onOpenMenu}
          className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all cursor-pointer ${
            isMenuOpen
              ? "text-[#0F2A4A] font-bold"
              : "text-slate-500 hover:text-slate-800 font-medium"
          }`}
        >
          <div className="relative">
            <svg
              className={`h-5 w-5 transition-transform ${isMenuOpen ? "scale-110 text-[#0F2A4A]" : ""}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="18" x2="20" y2="18" />
            </svg>
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight">More</span>
          {isMenuOpen && (
            <span className="absolute bottom-0.5 h-1 w-6 rounded-full bg-[#0F2A4A]" />
          )}
        </button>
      </div>
    </nav>
  );
}
