import { NextRequest, NextResponse } from "next/server";
import { addEnquiry, getAllEnquiries } from "@/lib/admin/db";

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
      propertyId,
      propertySlug,
      propertyName,
      propertyLocation,
      propertyPrice,
      propertyUrl,
      source,
      comparisonPropertyIds,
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

    const effectiveMessage = (message && typeof message === "string" && message.trim())
      ? message.trim()
      : `Inquiry regarding ${propertyName || interestedProject || "residential properties in NCR"}.`;

    const record = addEnquiry({
      name: name.trim(),
      phone: phone.trim(),
      email: email && typeof email === "string" && email.trim() ? email.trim() : null,
      message: effectiveMessage,
      propertyId: propertyId || propertySlug || null,
      propertySlug: propertySlug || propertyId || null,
      propertyName: propertyName || interestedProject || null,
      propertyLocation: propertyLocation || preferredLocation || null,
      propertyPrice: propertyPrice || budgetRange || null,
      propertyUrl: propertyUrl || null,
      source: source || "Aastha Realators Homes Contact Desk",
      enquiryType: enquiryType || "General Enquiry",
      comparisonPropertyIds: Array.isArray(comparisonPropertyIds) ? comparisonPropertyIds : undefined,
      status: "New",
      assignedAdmin: null,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Thank you for reaching out! Your enquiry has been received. Our senior property advisor will get in touch with you shortly.",
        enquiryId: record.id,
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
    const data = getAllEnquiries();
    return NextResponse.json({ enquiries: data, total: data.length });
  } catch (error) {
    console.error("GET /api/enquiry error:", error);
    return NextResponse.json({ error: "Failed to load enquiries" }, { status: 500 });
  }
}
