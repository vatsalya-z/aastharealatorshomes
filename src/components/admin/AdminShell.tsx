"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";
import { AdminMobileBottomNav } from "./AdminMobileBottomNav";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/admin/login";
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (isLoginPage) {
    return <div className="min-h-screen bg-[#0F2A4A] text-slate-900">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900 flex flex-col font-sans admin-theme text-sm selection:bg-amber-100 overflow-x-hidden">
      {/* Mobile Drawer & Desktop Sidebar */}
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-64 flex flex-col flex-1 min-w-0">
        <AdminHeader
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          isSidebarOpen={sidebarOpen}
        />
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-24 md:pb-8">
          {children}
        </main>
      </div>

      {/* Native App-style Mobile Bottom Navigation Dock (max-width: 768px) */}
      <AdminMobileBottomNav
        onOpenMenu={() => setSidebarOpen((prev) => !prev)}
        isMenuOpen={sidebarOpen}
      />
    </div>
  );
}
