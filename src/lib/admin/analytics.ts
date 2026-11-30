import { getAllEnquiries, getAllEvents, getAllProperties, getISTDate } from "./db";
import {
  DashboardSummary,
  TrafficDataPoint,
  EnquiryDataPoint,
  PropertyMetric,
} from "./types";

/**
 * Calculate Summary Cards for Dashboard
 */
export function getDashboardSummary(): DashboardSummary {
  const events = getAllEvents();
  const enquiries = getAllEnquiries();
  const todayIST = getISTDate();

  // Previous date calculation
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayIST = getISTDate(yesterday);

  // Visitors (unique sessions)
  const allSessionIds = new Set(events.map((e) => e.sessionId));
  const todaySessionIds = new Set(
    events.filter((e) => e.istDate === todayIST).map((e) => e.sessionId)
  );
  const yesterdaySessionIds = new Set(
    events.filter((e) => e.istDate === yesterdayIST).map((e) => e.sessionId)
  );

  const totalVisitors = allSessionIds.size;
  const todayVisitors = todaySessionIds.size;
  const yesterdayVisitors = yesterdaySessionIds.size;
  const visitorsGrowth =
    yesterdayVisitors > 0
      ? Number((((todayVisitors - yesterdayVisitors) / yesterdayVisitors) * 100).toFixed(1))
      : todayVisitors > 0
      ? 100
      : 0;

  // Property Page Views
  const propertyViewEvents = events.filter((e) => e.eventName === "property_view");
  const totalPropertyViews = propertyViewEvents.length;
  const todayPropertyViews = propertyViewEvents.filter((e) => e.istDate === todayIST).length;
  const yesterdayPropertyViews = propertyViewEvents.filter((e) => e.istDate === yesterdayIST).length;
  const propertyViewsGrowth =
    yesterdayPropertyViews > 0
      ? Number((((todayPropertyViews - yesterdayPropertyViews) / yesterdayPropertyViews) * 100).toFixed(1))
      : todayPropertyViews > 0
      ? 100
      : 0;

  // Enquiries
  const totalEnquiries = enquiries.length;
  const todayEnquiries = enquiries.filter(
    (e) => getISTDate(new Date(e.createdAt)) === todayIST
  ).length;
  const yesterdayEnquiries = enquiries.filter(
    (e) => getISTDate(new Date(e.createdAt)) === yesterdayIST
  ).length;
  const enquiriesGrowth =
    yesterdayEnquiries > 0
      ? Number((((todayEnquiries - yesterdayEnquiries) / yesterdayEnquiries) * 100).toFixed(1))
      : todayEnquiries > 0
      ? 100
      : 0;

  const pendingEnquiries = enquiries.filter(
    (e) => e.status === "New" || e.status === "Follow-up Required"
  ).length;

  const conversionRate =
    totalVisitors > 0 ? Number(((totalEnquiries / totalVisitors) * 100).toFixed(1)) : 0;

  return {
    totalVisitors,
    todayVisitors,
    visitorsGrowth,
    totalPropertyViews,
    todayPropertyViews,
    propertyViewsGrowth,
    totalEnquiries,
    todayEnquiries,
    enquiriesGrowth,
    pendingEnquiries,
    conversionRate,
  };
}

/**
 * Daily Traffic Trends for 7, 30, or 90 days
 */
export function getTrafficChartData(days = 7): TrafficDataPoint[] {
  const events = getAllEvents();
  const dateMap = new Map<string, { visitors: Set<string>; pageViews: number }>();

  // Initialize all days in range to ensure continuous timeline
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = getISTDate(d);
    dateMap.set(dateStr, { visitors: new Set(), pageViews: 0 });
  }

  for (const ev of events) {
    if (dateMap.has(ev.istDate)) {
      const entry = dateMap.get(ev.istDate)!;
      entry.visitors.add(ev.sessionId);
      if (ev.eventName === "page_view" || ev.eventName === "property_view") {
        entry.pageViews++;
      }
    }
  }

  const result: TrafficDataPoint[] = [];
  dateMap.forEach((val, date) => {
    result.push({
      date,
      visitors: val.visitors.size,
      pageViews: val.pageViews,
    });
  });

  return result;
}

/**
 * Daily Enquiry Trends for 7, 30, or 90 days
 */
export function getEnquiryChartData(days = 7): EnquiryDataPoint[] {
  const enquiries = getAllEnquiries();
  const dateMap = new Map<string, number>();

  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    dateMap.set(getISTDate(d), 0);
  }

  for (const enq of enquiries) {
    const dateStr = getISTDate(new Date(enq.createdAt));
    if (dateMap.has(dateStr)) {
      dateMap.set(dateStr, (dateMap.get(dateStr) || 0) + 1);
    }
  }

  const result: EnquiryDataPoint[] = [];
  dateMap.forEach((count, date) => {
    result.push({ date, count });
  });

  return result;
}

/**
 * Enquiry Source Breakdown
 */
export function getEnquirySourceDistribution(): { source: string; count: number }[] {
  const enquiries = getAllEnquiries();
  const sourceMap = new Map<string, number>();

  for (const enq of enquiries) {
    const s = enq.source || "Website Contact Desk";
    sourceMap.set(s, (sourceMap.get(s) || 0) + 1);
  }

  const result: { source: string; count: number }[] = [];
  sourceMap.forEach((count, source) => {
    result.push({ source, count });
  });

  return result.sort((a, b) => b.count - a.count);
}

/**
 * Property Analytics & Metrics
 */
export function getPropertyAnalytics(filterDays?: number): PropertyMetric[] {
  const properties = getAllProperties();
  const events = getAllEvents();
  const enquiries = getAllEnquiries();
  const todayIST = getISTDate();

  let filteredEvents = events;
  if (filterDays && filterDays > 0) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - filterDays);
    const cutoffIST = getISTDate(cutoff);
    filteredEvents = events.filter((e) => e.istDate >= cutoffIST);
  }

  return properties.map((prop) => {
    const propEvents = filteredEvents.filter(
      (e) => e.propertyId === prop.slug || e.propertyId === prop.id || e.pageUrl?.includes(prop.slug)
    );

    const views = propEvents.filter((e) => e.eventName === "property_view").length;
    const todayViews = propEvents.filter(
      (e) => e.eventName === "property_view" && e.istDate === todayIST
    ).length;
    const enquiryClicks = propEvents.filter((e) => e.eventName === "enquiry_button_click").length;
    const popupOpens = propEvents.filter((e) => e.eventName === "popup_open").length;

    const propEnquiries = enquiries.filter(
      (enq) =>
        enq.propertySlug === prop.slug ||
        enq.propertyId === prop.id ||
        enq.propertyName?.toLowerCase() === prop.name.toLowerCase()
    ).length;

    const conversionRate = views > 0 ? Number(((propEnquiries / views) * 100).toFixed(1)) : 0;

    return {
      slug: prop.slug,
      name: prop.name,
      image: prop.image,
      location: prop.locality ? `${prop.locality}, ${prop.city}` : prop.city,
      views,
      todayViews,
      enquiryClicks,
      popupOpens,
      enquiries: propEnquiries,
      conversionRate,
    };
  }).sort((a, b) => b.views - a.views);
}

/**
 * Traffic Sources Breakdown
 */
export function getTrafficSourcesDistribution(): { source: string; visitors: number; percentage: number }[] {
  const events = getAllEvents();
  const total = events.length;
  if (total === 0) {
    return [
      { source: "Direct", visitors: 0, percentage: 0 },
      { source: "Google / Organic", visitors: 0, percentage: 0 },
      { source: "Social Media", visitors: 0, percentage: 0 },
      { source: "Referral", visitors: 0, percentage: 0 },
    ];
  }

  let direct = 0;
  let organic = 0;
  let social = 0;
  let referral = 0;

  for (const e of events) {
    const ref = (e.referrer || "").toLowerCase();
    const utm = (e.utmSource || "").toLowerCase();

    if (utm.includes("google") || ref.includes("google") || ref.includes("bing") || ref.includes("yahoo")) {
      organic++;
    } else if (
      utm.includes("facebook") ||
      utm.includes("instagram") ||
      utm.includes("whatsapp") ||
      ref.includes("instagram") ||
      ref.includes("facebook") ||
      ref.includes("t.co") ||
      ref.includes("linkedin")
    ) {
      social++;
    } else if (ref && !ref.includes("aastharealatorshomes.com") && !ref.includes("localhost")) {
      referral++;
    } else {
      direct++;
    }
  }

  return [
    { source: "Direct", visitors: direct, percentage: Number(((direct / total) * 100).toFixed(1)) },
    { source: "Google / Organic", visitors: organic, percentage: Number(((organic / total) * 100).toFixed(1)) },
    { source: "Social Media", visitors: social, percentage: Number(((social / total) * 100).toFixed(1)) },
    { source: "Referral", visitors: referral, percentage: Number(((referral / total) * 100).toFixed(1)) },
  ];
}

/**
 * Device Distribution Breakdown
 */
export function getDeviceDistribution(): { device: string; count: number; percentage: number }[] {
  const events = getAllEvents();
  const total = events.length;
  if (total === 0) {
    return [
      { device: "Mobile", count: 0, percentage: 0 },
      { device: "Desktop", count: 0, percentage: 0 },
      { device: "Tablet", count: 0, percentage: 0 },
    ];
  }

  let mobile = 0;
  let desktop = 0;
  let tablet = 0;

  for (const e of events) {
    if (e.device === "mobile") mobile++;
    else if (e.device === "tablet") tablet++;
    else desktop++;
  }

  return [
    { device: "Mobile", count: mobile, percentage: Number(((mobile / total) * 100).toFixed(1)) },
    { device: "Desktop", count: desktop, percentage: Number(((desktop / total) * 100).toFixed(1)) },
    { device: "Tablet", count: tablet, percentage: Number(((tablet / total) * 100).toFixed(1)) },
  ];
}

/**
 * Top Visited Pages
 */
export function getTopVisitedPages(limit = 10): { url: string; views: number }[] {
  const events = getAllEvents().filter((e) => e.eventName === "page_view" || e.eventName === "property_view");
  const map = new Map<string, number>();

  for (const e of events) {
    const u = e.pageUrl || "/";
    map.set(u, (map.get(u) || 0) + 1);
  }

  const list: { url: string; views: number }[] = [];
  map.forEach((views, url) => list.push({ url, views }));
  return list.sort((a, b) => b.views - a.views).slice(0, limit);
}

/**
 * Recent Activity Log
 */
export function getRecentActivity(limit = 15): { id: string; type: string; title: string; subtitle: string; time: string; badge: string }[] {
  const events = getAllEvents();
  const enquiries = getAllEnquiries();

  const combined: { id: string; type: string; title: string; subtitle: string; time: string; timestamp: number; badge: string }[] = [];

  for (const enq of enquiries.slice(0, limit)) {
    combined.push({
      id: enq.id,
      type: "enquiry",
      title: `New Enquiry from ${enq.name}`,
      subtitle: `${enq.propertyName || enq.interestedProject || "General Lead"} • ${enq.phone}`,
      time: enq.createdAt,
      timestamp: new Date(enq.createdAt).getTime(),
      badge: enq.status,
    });
  }

  for (const ev of events.slice(-limit).reverse()) {
    let title = "Website Activity";
    let badge = "Info";

    if (ev.eventName === "property_view") {
      title = `Property Viewed: ${ev.propertyName || ev.propertyId || "Details"}`;
      badge = "View";
    } else if (ev.eventName === "enquiry_button_click") {
      title = `Enquiry Button Clicked: ${ev.propertyName || "Property"}`;
      badge = "Intent";
    } else if (ev.eventName === "popup_open") {
      title = `Enquiry Modal Opened: ${ev.propertyName || "Compare/Property"}`;
      badge = "Popup";
    } else if (ev.eventName === "compare_selected") {
      title = `Property Added to Compare: ${ev.propertyName || ev.propertyId}`;
      badge = "Compare";
    } else if (ev.eventName === "contact_click") {
      title = "Contact/WhatsApp Helpline Clicked";
      badge = "Contact";
    }

    combined.push({
      id: ev.id,
      type: "event",
      title,
      subtitle: `${ev.pageUrl} • ${ev.device}`,
      time: ev.timestamp,
      timestamp: new Date(ev.timestamp).getTime(),
      badge,
    });
  }

  return combined.sort((a, b) => b.timestamp - a.timestamp).slice(0, limit);
}
