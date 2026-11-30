"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { recordEvent } from "@/lib/tracking";

export function AnalyticsTracker() {
  const pathname = usePathname();
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  const lastPathRef = useRef<string | null>(null);

  // Track page views in custom CRM database
  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (lastPathRef.current === pathname) return;
    lastPathRef.current = pathname;

    recordEvent("page_view", { pageUrl: pathname });
  }, [pathname]);

  if (!gaId) return null;

  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
      />
      <Script
        id="google-analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${gaId}', {
              page_path: window.location.pathname,
              send_page_view: true
            });
          `,
        }}
      />
    </>
  );
}

/**
 * Event Tracking Helper for Conversions
 * Safe for use anywhere in client components.
 */
export function trackEvent(
  action: string,
  category: "Conversion" | "Engagement" | "Lead",
  label: string,
  value?: number
) {
  if (typeof window !== "undefined" && (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag) {
    (window as unknown as { gtag: (...args: unknown[]) => void }).gtag("event", action, {
      event_category: category,
      event_label: label,
      value: value,
    });
  }
}
