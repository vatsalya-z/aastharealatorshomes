import fs from "fs";
import path from "path";
import { EnquiryRecord, TrackingEvent, EnquiryStatus } from "./types";
import rawProperties from "@/data/all_properties.json";
import { Property } from "@/types/property";

const ENQUIRIES_FILE = path.join(process.cwd(), "src", "data", "enquiries.json");
const EVENTS_FILE = path.join(process.cwd(), "src", "data", "events.json");

/**
 * Returns current date string formatted as YYYY-MM-DD in Asia/Kolkata timezone
 */
export function getISTDate(d = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
  } catch {
    return d.toISOString().split("T")[0];
  }
}

/**
 * Normalizes legacy status formats to modern EnquiryStatus
 */
function normalizeStatus(s?: string): EnquiryStatus {
  if (!s) return "New";
  const upper = s.toUpperCase();
  if (upper === "NEW") return "New";
  if (upper === "CONTACTED") return "Contacted";
  if (upper === "IN_PROGRESS" || upper === "FOLLOW-UP REQUIRED" || upper === "FOLLOW_UP") return "Follow-up Required";
  if (upper === "INTERESTED") return "Interested";
  if (upper === "CONVERTED") return "Converted";
  if (upper === "CLOSED") return "Closed";
  return (s as EnquiryStatus) || "New";
}

/**
 * Read all enquiries from data store
 */
export function getAllEnquiries(): EnquiryRecord[] {
  try {
    if (!fs.existsSync(ENQUIRIES_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(ENQUIRIES_FILE, "utf8");
    if (!raw.trim()) return [];
    const list: EnquiryRecord[] = JSON.parse(raw);
    return list.map((item) => ({
      ...item,
      status: normalizeStatus(item.status),
      notes: Array.isArray(item.notes) ? item.notes : [],
    }));
  } catch (error) {
    console.error("Error reading enquiries.json:", error);
    return [];
  }
}

/**
 * Save all enquiries to data store
 */
export function saveAllEnquiries(enquiries: EnquiryRecord[]): boolean {
  try {
    fs.writeFileSync(ENQUIRIES_FILE, JSON.stringify(enquiries, null, 2), "utf8");
    return true;
  } catch (error) {
    console.error("Error saving enquiries.json:", error);
    return false;
  }
}

/**
 * Add a new enquiry to data store
 */
export function addEnquiry(enquiry: Omit<EnquiryRecord, "id" | "createdAt" | "updatedAt" | "status"> & { status?: EnquiryStatus }): EnquiryRecord {
  const all = getAllEnquiries();
  const now = new Date().toISOString();
  const record: EnquiryRecord = {
    ...enquiry,
    id: `enq_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    status: enquiry.status || "New",
    notes: [],
    createdAt: now,
    updatedAt: now,
  };
  all.unshift(record);
  saveAllEnquiries(all);

  // Automatically record enquiry_submitted event in tracking
  try {
    recordTrackingEvent({
      eventName: "enquiry_submitted",
      pageUrl: record.propertyUrl || record.source || "/enquire",
      propertyId: record.propertySlug || record.propertyId || null,
      propertyName: record.propertyName || null,
      sessionId: `lead_${record.id}`,
      device: "desktop",
    });
  } catch (e) {
    console.error("Failed to auto-track enquiry event:", e);
  }

  return record;
}

/**
 * Update an existing enquiry's status, notes, or assigned admin
 */
export function updateEnquiry(
  id: string,
  updates: Partial<Pick<EnquiryRecord, "status" | "assignedAdmin">> & { newNote?: { text: string; admin?: string } }
): EnquiryRecord | null {
  const all = getAllEnquiries();
  const index = all.findIndex((e) => e.id === id);
  if (index === -1) return null;

  const current = all[index];
  const now = new Date().toISOString();

  if (updates.status) {
    current.status = normalizeStatus(updates.status);
  }
  if (updates.assignedAdmin !== undefined) {
    current.assignedAdmin = updates.assignedAdmin;
  }
  if (updates.newNote && updates.newNote.text.trim()) {
    if (!current.notes) current.notes = [];
    current.notes.unshift({
      id: `note_${Date.now()}`,
      text: updates.newNote.text.trim(),
      createdAt: now,
      admin: updates.newNote.admin || "Admin",
    });
  }

  current.updatedAt = now;
  all[index] = current;
  saveAllEnquiries(all);
  return current;
}

/**
 * Read all tracking events from data store
 */
export function getAllEvents(): TrackingEvent[] {
  try {
    if (!fs.existsSync(EVENTS_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(EVENTS_FILE, "utf8");
    if (!raw.trim()) return [];
    return JSON.parse(raw);
  } catch (error) {
    console.error("Error reading events.json:", error);
    return [];
  }
}

/**
 * Append a tracking event to data store
 */
export function recordTrackingEvent(event: Omit<TrackingEvent, "id" | "timestamp" | "istDate">): TrackingEvent {
  const events = getAllEvents();
  const now = new Date();
  const fullEvent: TrackingEvent = {
    ...event,
    id: `ev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    timestamp: now.toISOString(),
    istDate: getISTDate(now),
  };

  events.push(fullEvent);
  // Cap at 20,000 recent events to prevent unbounded JSON file size
  if (events.length > 20000) {
    events.splice(0, events.length - 20000);
  }

  try {
    fs.writeFileSync(EVENTS_FILE, JSON.stringify(events, null, 2), "utf8");
  } catch (error) {
    console.error("Error writing events.json:", error);
  }

  return fullEvent;
}

/**
 * Read all properties from existing property database
 */
export function getAllProperties(): Property[] {
  return rawProperties as unknown as Property[];
}
