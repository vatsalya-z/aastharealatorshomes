"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconBuilding,
  IconPhone,
} from "@/components/Icons";

function IconHome(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

export function MobileStickyBottomBar() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const tabs = [
    {
      label: "Home",
      href: "/",
      icon: IconHome,
      isActive: pathname === "/",
    },
    {
      label: "Properties",
      href: "/properties",
      icon: IconBuilding,
      isActive: pathname.startsWith("/properties"),
    },
    {
      label: "Contact",
      href: "/contact",
      icon: IconPhone,
      isActive: pathname === "/contact",
    },
  ];

  return (
    <nav
      aria-label="Mobile Bottom App Navigation"
      className="fixed inset-x-0 bottom-0 z-50 flex md:hidden items-center justify-around bg-primary border-t border-white/10 shadow-lg px-2 pt-1 pb-[calc(0.4rem+env(safe-area-inset-bottom,0px))] h-[calc(64px+env(safe-area-inset-bottom,0px))]"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <Link
            key={tab.label}
            href={tab.href}
            className={`relative flex flex-1 flex-col items-center justify-center min-h-[48px] py-1 transition-colors select-none ${
              tab.isActive
                ? "text-accent font-semibold"
                : "text-white/70 hover:text-white"
            }`}
          >
            <div className="relative flex items-center justify-center">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>

            <span className="mt-1 text-[11px] leading-tight tracking-tight">
              {tab.label}
            </span>

            {tab.isActive && (
              <span
                aria-hidden="true"
                className="mt-0.5 h-1 w-1 rounded-full bg-accent shadow-xs"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export default MobileStickyBottomBar;
