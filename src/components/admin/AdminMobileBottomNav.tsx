"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { IconClock, IconDownload, IconMail, IconMenu } from "@/components/Icons";

interface AdminMobileBottomNavProps {
  onOpenMenu: () => void;
  isMenuOpen: boolean;
}

function BottomNavInner({ onOpenMenu, isMenuOpen }: AdminMobileBottomNavProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");

  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [followUpCount, setFollowUpCount] = useState<number>(0);

  useEffect(() => {
    let isMounted = true;
    async function checkPendingLeads() {
      try {
        const res = await fetch("/api/admin/enquiries");
        if (res.ok) {
          const data = await res.json();
          if (isMounted && Array.isArray(data.enquiries)) {
            const newLeads = data.enquiries.filter(
              (e: { status?: string }) => e.status === "New"
            ).length;
            const followUps = data.enquiries.filter(
              (e: { status?: string }) => e.status === "Follow-up Required"
            ).length;
            setUnreadCount(newLeads);
            setFollowUpCount(followUps);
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
  }, [pathname, statusParam]);

  const isFollowUpTab =
    pathname.startsWith("/admin/enquiries") && statusParam === "Follow-up Required";

  const navItems = [
    {
      label: "Dashboard",
      href: "/admin/dashboard",
      active: pathname === "/admin/dashboard",
      badge: null,
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      label: "Leads",
      href: "/admin/enquiries",
      active: pathname.startsWith("/admin/enquiries") && !isFollowUpTab,
      badge: unreadCount > 0 ? (unreadCount > 99 ? "99+" : String(unreadCount)) : null,
      badgeClass: "bg-amber-500 text-white",
      icon: <IconMail className="h-5 w-5" />,
    },
    {
      label: "Follow-ups",
      href: "/admin/enquiries?status=Follow-up+Required",
      active: isFollowUpTab,
      badge: followUpCount > 0 ? (followUpCount > 99 ? "99+" : String(followUpCount)) : null,
      badgeClass: "bg-purple-600 text-white",
      icon: <IconClock className="h-5 w-5" />,
    },
    {
      label: "Reports",
      href: "/admin/reports",
      active: pathname.startsWith("/admin/reports"),
      badge: null,
      icon: <IconDownload className="h-5 w-5" />,
    },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 md:hidden px-1.5 pt-1 shadow-[0_-4px_16px_rgba(15,42,74,0.08)] safe-bottom"
    >
      <div className="grid grid-cols-5 items-center gap-0.5">
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            className={`flex flex-col items-center justify-center min-h-[52px] py-1.5 px-1 rounded-xl transition-colors relative ${
              item.active
                ? "text-[#0F2A4A] bg-[#0F2A4A]/8 font-bold"
                : "text-slate-600 hover:text-slate-900 font-medium"
            }`}
          >
            <div className="relative">
              <span>{item.icon}</span>
              {item.badge && (
                <span
                  className={`absolute -top-1.5 -right-3 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full text-[10px] font-extrabold shadow-xs ${
                    item.badgeClass || "bg-amber-500 text-white"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </div>

            <span className="text-[11px] mt-0.5 tracking-tight truncate max-w-full leading-none">
              {item.label}
            </span>
          </Link>
        ))}

        {/* More Tab to open Navigation Drawer (Public Website & Log Out) */}
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="More navigation and account options"
          aria-expanded={isMenuOpen}
          className={`btn-unstyled flex flex-col items-center justify-center min-h-[52px] py-1.5 px-1 rounded-xl transition-colors cursor-pointer ${
            isMenuOpen
              ? "text-[#0F2A4A] bg-[#0F2A4A]/8 font-bold"
              : "text-slate-600 hover:text-slate-900 font-medium"
          }`}
        >
          <IconMenu className="h-5 w-5" />
          <span className="text-[11px] mt-0.5 tracking-tight leading-none">More</span>
        </button>
      </div>
    </nav>
  );
}

export function AdminMobileBottomNav(props: AdminMobileBottomNavProps) {
  return (
    <Suspense fallback={null}>
      <BottomNavInner {...props} />
    </Suspense>
  );
}
