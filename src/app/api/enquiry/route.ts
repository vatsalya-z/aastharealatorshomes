import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const ENQUIRIES_FILE = path.join(process.cwd(), "src", "data", "enquiries.json");

export interface EnquiryRecord {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  enquiryType: string;
  interestedProject?: string | null;
  preferredLocation?: string | null;
  budgetRange?: string | null;
  message: string;
  propertySlug?: string | null;
  propertyName?: string | null;
  source: string;
  status: "NEW" | "IN_PROGRESS" | "CONTACTED" | "CLOSED";
  createdAt: string;
  updatedAt?: string;
}

function getStoredEnquiries(): EnquiryRecord[] {
  try {
    if (fs.existsSync(ENQUIRIES_FILE)) {
      return JSON.parse(fs.readFileSync(ENQUIRIES_FILE, "utf8"));
    }
  } catch {
    // fallback
  }
  return [];
}

function saveEnquiries(data: EnquiryRecord[]) {
  try {
    fs.writeFileSync(ENQUIRIES_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    console.error("Failed to write to enquiries.json:", error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      phone,
      email,
      message,
      enquiryType,
      interestedProject,
      preferredLocation,
      budgetRange,
      propertySlug,
      propertyName,
      source,
    } = body;

    // 1. Validation
    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }

    if (!phone || typeof phone !== "string" || !phone.trim()) {
      return NextResponse.json(
        { error: "Please enter your mobile phone number." },
        { status: 400 }
      );
    }

    // Clean phone number (strip spaces, dashes, +91)
    const cleanPhone = phone.replace(/[\s\-\(\)\+]/g, "");
    const indianPhoneRegex = /^(?:91)?[6-9]\d{9}$/;
    if (!indianPhoneRegex.test(cleanPhone)) {
      return NextResponse.json(
        { error: "Please provide a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    // Email validation if provided
    if (email && typeof email === "string" && email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        return NextResponse.json(
          { error: "Please provide a valid email address." },
          { status: 400 }
        );
      }
    }

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Please provide your message or requirement details." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const enquiryRecord: EnquiryRecord = {
      id: `enq-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      email: email && typeof email === "string" ? email.trim() : null,
      enquiryType: enquiryType || "General Enquiry",
      interestedProject: interestedProject || propertyName || null,
      preferredLocation: preferredLocation || null,
      budgetRange: budgetRange || null,
      message: message.trim(),
      propertySlug: propertySlug || null,
      propertyName: propertyName || null,
      source: source || "Aastha Realators Homes Contact Desk",
      status: "NEW",
      createdAt: now,
      updatedAt: now,
    };

    const existing = getStoredEnquiries();
    existing.unshift(enquiryRecord);
    saveEnquiries(existing);

    return NextResponse.json(
      {
        success: true,
        message: "Thank you for reaching out! Your enquiry has been received. Our senior property advisor will get in touch with you shortly.",
        enquiryId: enquiryRecord.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/enquiry error:", error);
    return NextResponse.json(
      { error: "Internal server error submitting enquiry. Please contact our direct phone helpline." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const data = getStoredEnquiries();
    return NextResponse.json({ enquiries: data, total: data.length });
  } catch (error) {
    console.error("GET /api/enquiry error:", error);
    return NextResponse.json({ error: "Failed to load enquiries" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: "Enquiry ID and new status are required." },
        { status: 400 }
      );
    }

    const existing = getStoredEnquiries();
    const index = existing.findIndex((e) => e.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }

    existing[index].status = status;
    existing[index].updatedAt = new Date().toISOString();
    saveEnquiries(existing);

    return NextResponse.json({ success: true, updated: existing[index] });
  } catch (error) {
    console.error("PATCH /api/enquiry error:", error);
    return NextResponse.json({ error: "Failed to update enquiry status" }, { status: 500 });
  }
}
