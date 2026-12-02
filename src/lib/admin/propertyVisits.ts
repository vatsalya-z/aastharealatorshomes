import { getAllEnquiries, getAllEvents, getAllProperties, getISTDate } from "./db";

export interface PropertyVisitItem {
  id: string;
  propertySlug: string;
  propertyName: string;
  location: string;
  pageUrl: string;
  timestamp: string;
  istDate: string;
  device: "desktop" | "tablet" | "mobile";
  browser: string;
  referrer: string;
}

export interface PropertyVisitSummaryItem {
  propertySlug: string;
  propertyName: string;
  location: string;
  totalViews: number;
  todayViews: number;
  lastVisitedAt: string;
}

export interface PropertyVisitsReport {
  totalVisits: number;
  todayVisits: number;
  uniquePropertiesToday: number;
  visits: PropertyVisitItem[];
  propertySummary: PropertyVisitSummaryItem[];
}

function formatReferrerLabel(referrer?: string | null, utmSource?: string | null): string {
  const raw = (utmSource || referrer || "").trim();
  if (!raw || raw.toLowerCase() === "direct") return "Direct";
  const lower = raw.toLowerCase();
  if (lower.includes("whatsapp")) return "WhatsApp";
  if (lower.includes("google")) return "Google";
  if (lower.includes("facebook") || lower.includes("fb")) return "Facebook";
  if (lower.includes("instagram")) return "Instagram";
  if (lower.includes("aastharealatorshomes.com") || lower.includes("localhost")) {
    return "Internal Navigation";
  }
  return raw;
}

function extractSlugFromUrl(pageUrl?: string): string {
  if (!pageUrl) return "";
  const match = pageUrl.match(/\/properties\/([^/?#]+)/i);
  return match ? match[1] : "";
}

export function getPropertyVisitsReport(limit = 150): PropertyVisitsReport {
  const events = getAllEvents();
  const properties = getAllProperties();
  const todayIST = getISTDate();

  const propBySlug = new Map<string, { slug: string; name: string; location: string }>();
  for (const prop of properties) {
    const location = prop.locality ? `${prop.locality}, ${prop.city}` : prop.city || "";
    const entry = { slug: prop.slug, name: prop.name, location };
    propBySlug.set(prop.slug.toLowerCase(), entry);
    if (prop.id) {
      propBySlug.set(String(prop.id).toLowerCase(), entry);
    }
  }

  const propertyViewEvents = events
    .filter((ev) => ev.eventName === "property_view")
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  let todayVisits = 0;
  const todayPropsSet = new Set<string>();
  const summaryMap = new Map<string, PropertyVisitSummaryItem>();

  const visits: PropertyVisitItem[] = [];

  for (const ev of propertyViewEvents) {
    const rawSlug = ev.propertyId || extractSlugFromUrl(ev.pageUrl) || "unknown";
    const matched = propBySlug.get(rawSlug.toLowerCase());
    const propertySlug = matched?.slug || rawSlug;
    const propertyName = matched?.name || ev.propertyName || rawSlug;
    const location = matched?.location || "";

    const isToday = ev.istDate === todayIST;
    if (isToday) {
      todayVisits++;
      todayPropsSet.add(propertySlug);
    }

    const existing = summaryMap.get(propertySlug);
    if (!existing) {
      summaryMap.set(propertySlug, {
        propertySlug,
        propertyName,
        location,
        totalViews: 1,
        todayViews: isToday ? 1 : 0,
        lastVisitedAt: ev.timestamp,
      });
    } else {
      existing.totalViews++;
      if (isToday) existing.todayViews++;
    }

    if (visits.length < limit) {
      visits.push({
        id: ev.id,
        propertySlug,
        propertyName,
        location,
        pageUrl: ev.pageUrl || `/properties/${propertySlug}`,
        timestamp: ev.timestamp,
        istDate: ev.istDate,
        device: ev.device || "desktop",
        browser: ev.browser || "Unknown",
        referrer: formatReferrerLabel(ev.referrer, ev.utmSource),
      });
    }
  }

  const propertySummary = Array.from(summaryMap.values()).sort(
    (a, b) => new Date(b.lastVisitedAt).getTime() - new Date(a.lastVisitedAt).getTime()
  );

  return {
    totalVisits: propertyViewEvents.length,
    todayVisits,
    uniquePropertiesToday: todayPropsSet.size,
    visits,
    propertySummary,
  };
}

export interface DailyMetricEntry {
  date: string;
  propertySlug: string;
  visits: number;
  enquiries: number;
}

export interface DailyVisitsAndEnquiriesData {
  dates: string[];
  properties: { slug: string; name: string }[];
  entries: DailyMetricEntry[];
}

export function getDailyVisitsAndEnquiriesData(maxDays = 90): DailyVisitsAndEnquiriesData {
  const events = getAllEvents();
  const enquiries = getAllEnquiries();
  const properties = getAllProperties();

  const propByKey = new Map<string, { slug: string; name: string }>();
  for (const prop of properties) {
    const item = { slug: prop.slug, name: prop.name };
    propByKey.set(prop.slug.toLowerCase(), item);
    if (prop.id) propByKey.set(String(prop.id).toLowerCase(), item);
    propByKey.set(prop.name.toLowerCase(), item);
  }

  const dates: string[] = [];
  const dateSet = new Set<string>();
  const now = new Date();
  for (let i = maxDays - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const ist = getISTDate(d);
    dates.push(ist);
    dateSet.add(ist);
  }

  const bucketMap = new Map<string, DailyMetricEntry>();
  const activePropsMap = new Map<string, string>();

  const upsertBucket = (date: string, slug: string, name: string) => {
    const key = `${date}::${slug}`;
    let entry = bucketMap.get(key);
    if (!entry) {
      entry = { date, propertySlug: slug, visits: 0, enquiries: 0 };
      bucketMap.set(key, entry);
    }
    if (!activePropsMap.has(slug)) {
      activePropsMap.set(slug, name);
    }
    return entry;
  };

  for (const ev of events) {
    if (ev.eventName !== "property_view" || !dateSet.has(ev.istDate)) continue;
    const rawKey = (ev.propertyId || extractSlugFromUrl(ev.pageUrl) || ev.propertyName || "unknown").toLowerCase();
    const matched = propByKey.get(rawKey);
    const slug = matched?.slug || ev.propertyId || extractSlugFromUrl(ev.pageUrl) || "unknown";
    const name = matched?.name || ev.propertyName || slug;
    upsertBucket(ev.istDate, slug, name).visits++;
  }

  for (const enq of enquiries) {
    const istDate = getISTDate(new Date(enq.createdAt));
    if (!dateSet.has(istDate)) continue;
    const rawKey = (
      enq.propertySlug ||
      enq.propertyId ||
      enq.propertyName ||
      enq.interestedProject ||
      ""
    )
      .trim()
      .toLowerCase();
    const matched = rawKey ? propByKey.get(rawKey) : undefined;
    const slug = matched?.slug || enq.propertySlug || (rawKey ? rawKey : "__general__");
    const name =
      matched?.name ||
      enq.propertyName ||
      enq.interestedProject ||
      (slug === "__general__" ? "General Enquiry" : slug);
    upsertBucket(istDate, slug, name).enquiries++;
  }

  const propertyList = Array.from(activePropsMap.entries())
    .map(([slug, name]) => ({ slug, name }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    dates,
    properties: propertyList,
    entries: Array.from(bucketMap.values()),
  };
}
