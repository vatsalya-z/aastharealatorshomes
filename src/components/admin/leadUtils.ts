import { EnquiryRecord, EnquiryStatus } from "@/lib/admin/types";

export const LEAD_STATUS_OPTIONS: EnquiryStatus[] = [
  "New",
  "Contacted",
  "Follow-up Required",
  "Interested",
  "Converted",
  "Closed",
];

export function getLeadStatusBadgeClass(status: string): string {
  switch (status) {
    case "New":
      return "bg-amber-100 text-amber-900 border-amber-300 font-bold";
    case "Contacted":
      return "bg-blue-100 text-blue-900 border-blue-300 font-bold";
    case "Follow-up Required":
      return "bg-purple-100 text-purple-900 border-purple-300 font-bold";
    case "Interested":
      return "bg-emerald-100 text-emerald-900 border-emerald-300 font-bold";
    case "Converted":
      return "bg-teal-100 text-teal-900 border-teal-300 font-extrabold";
    case "Closed":
      return "bg-slate-100 text-slate-700 border-slate-300 font-semibold";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200 font-semibold";
  }
}

export function getTelHref(phone: string): string {
  const cleaned = (phone || "").replace(/[^0-9+]/g, "");
  return `tel:${cleaned || phone}`;
}

export function getWhatsAppHref(
  lead: Pick<EnquiryRecord, "name" | "phone" | "propertyName" | "propertySlug">
): string {
  const digits = (lead.phone || "").replace(/[^0-9]/g, "");
  let waNumber = digits;
  if (digits.length === 10) {
    waNumber = `91${digits}`;
  } else if (digits.length === 11 && digits.startsWith("0")) {
    waNumber = `91${digits.slice(1)}`;
  }

  const propertyLabel = lead.propertyName || lead.propertySlug || "our properties";
  const text = `Hello ${lead.name}, thank you for inquiring with Aastha Realators Homes regarding ${propertyLabel}. How can we assist you?`;
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
}

export function formatLeadDate(iso: string, withTime = false): string {
  try {
    const date = new Date(iso);
    if (withTime) {
      return date.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    return date.toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export function formatLeadShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
    });
  } catch {
    return iso;
  }
}

export function getInitials(name: string): string {
  const trimmed = (name || "").trim();
  if (!trimmed) return "LD";
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
}

export function exportLeadsToCSV(
  enquiries: EnquiryRecord[],
  filenamePrefix = "Aastha_Leads_Report"
): boolean {
  if (!enquiries || enquiries.length === 0) return false;

  const headers = [
    "Customer Name",
    "Phone",
    "Email",
    "Interested Property",
    "Property Location",
    "Source Page",
    "Enquiry Type",
    "Status",
    "Assigned To",
    "Created Date",
    "Message",
  ];

  const rows = enquiries.map((enq) => [
    `"${(enq.name || "").replace(/"/g, '""')}"`,
    `"${(enq.phone || "").replace(/"/g, '""')}"`,
    `"${(enq.email || "").replace(/"/g, '""')}"`,
    `"${(enq.propertyName || enq.propertySlug || enq.interestedProject || "General").replace(/"/g, '""')}"`,
    `"${(enq.propertyLocation || "").replace(/"/g, '""')}"`,
    `"${(enq.source || "").replace(/"/g, '""')}"`,
    `"${(enq.enquiryType || "").replace(/"/g, '""')}"`,
    `"${enq.status}"`,
    `"${(enq.assignedAdmin || "").replace(/"/g, '""')}"`,
    `"${formatLeadDate(enq.createdAt, true)}"`,
    `"${(enq.message || "").replace(/"/g, '""')}"`,
  ]);

  const csvContent =
    "data:text/csv;charset=utf-8," +
    [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${filenamePrefix}_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
