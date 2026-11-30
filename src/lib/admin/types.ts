export type EnquiryStatus =
  | "New"
  | "Contacted"
  | "Follow-up Required"
  | "Interested"
  | "Converted"
  | "Closed";

export interface EnquiryNote {
  id: string;
  text: string;
  createdAt: string;
  admin: string;
}

export interface EnquiryRecord {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  propertyId?: string | null;
  propertySlug?: string | null;
  propertyName?: string | null;
  interestedProject?: string | null;
  propertyLocation?: string | null;
  propertyPrice?: string | null;
  propertyUrl?: string | null;
  source: string;
  enquiryType: string;
  comparisonPropertyIds?: string[];
  status: EnquiryStatus;
  notes?: EnquiryNote[];
  assignedAdmin?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type TrackingEventType =
  | "page_view"
  | "property_view"
  | "enquiry_button_click"
  | "popup_open"
  | "enquiry_submitted"
  | "view_details_click"
  | "compare_selected"
  | "contact_click";

export interface TrackingEvent {
  id: string;
  eventName: TrackingEventType;
  pageUrl: string;
  propertyId?: string | null;
  propertyName?: string | null;
  sessionId: string;
  timestamp: string;
  istDate: string;
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  device: "desktop" | "tablet" | "mobile";
  browser?: string | null;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "super_admin" | "admin";
}

export interface DashboardSummary {
  totalVisitors: number;
  todayVisitors: number;
  visitorsGrowth: number;

  totalPropertyViews: number;
  todayPropertyViews: number;
  propertyViewsGrowth: number;

  totalEnquiries: number;
  todayEnquiries: number;
  enquiriesGrowth: number;

  pendingEnquiries: number;
  conversionRate: number; // percentage (enquiries / visitors) * 100
}

export interface TrafficDataPoint {
  date: string;
  visitors: number;
  pageViews: number;
}

export interface EnquiryDataPoint {
  date: string;
  count: number;
}

export interface PropertyMetric {
  slug: string;
  name: string;
  image?: string;
  location?: string;
  views: number;
  todayViews: number;
  enquiryClicks: number;
  popupOpens: number;
  enquiries: number;
  conversionRate: number;
}
