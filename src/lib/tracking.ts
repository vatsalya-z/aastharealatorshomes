"use client";

import { TrackingEventType } from "./admin/types";

const SESSION_KEY = "aastha_visitor_session_id";

/**
 * Returns or creates an anonymous unique session identifier stored in sessionStorage
 */
export function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "server_session";
  try {
    let sid = sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = `s_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return `s_${Date.now()}`;
  }
}

/**
 * Detect client device category
 */
function getDeviceType(): "desktop" | "tablet" | "mobile" {
  if (typeof window === "undefined") return "desktop";
  const width = window.innerWidth;
  if (width < 640) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
}

/**
 * Sends a non-blocking tracking event to the CRM backend
 */
export function recordEvent(
  eventName: TrackingEventType,
  meta?: {
    propertyId?: string | null;
    propertyName?: string | null;
    pageUrl?: string;
  }
) {
  if (typeof window === "undefined") return;

  const pathname = window.location.pathname;
  // Ignore tracking for admin routes
  if (pathname.startsWith("/admin")) return;

  const sessionId = getOrCreateSessionId();
  const device = getDeviceType();

  // Extract UTM parameters
  const urlParams = new URLSearchParams(window.location.search);
  const utmSource = urlParams.get("utm_source") || undefined;
  const utmMedium = urlParams.get("utm_medium") || undefined;
  const utmCampaign = urlParams.get("utm_campaign") || undefined;

  const payload = {
    eventName,
    pageUrl: meta?.pageUrl || pathname,
    propertyId: meta?.propertyId || null,
    propertyName: meta?.propertyName || null,
    sessionId,
    referrer: document.referrer || null,
    utmSource,
    utmMedium,
    utmCampaign,
    device,
  };

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
      navigator.sendBeacon("/api/track", blob);
    } else {
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Non-blocking fail-safe
  }
}
