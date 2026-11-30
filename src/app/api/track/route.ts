import { NextRequest, NextResponse } from "next/server";
import { recordTrackingEvent } from "@/lib/admin/db";
import { TrackingEventType } from "@/lib/admin/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      eventName,
      pageUrl,
      propertyId,
      propertyName,
      sessionId,
      referrer,
      utmSource,
      utmMedium,
      utmCampaign,
      device,
      browser,
    } = body;

    if (!eventName || !sessionId) {
      return NextResponse.json({ error: "Missing required tracking parameters" }, { status: 400 });
    }

    // Determine device category if not provided
    const userAgent = request.headers.get("user-agent") || "";
    let detectedDevice: "desktop" | "tablet" | "mobile" = device || "desktop";
    if (!device) {
      if (/tablet|ipad|playbook|silk/i.test(userAgent)) {
        detectedDevice = "tablet";
      } else if (/mobile|iphone|android|ipod|blackberry|opera mini|iemobile/i.test(userAgent)) {
        detectedDevice = "mobile";
      }
    }

    const recorded = recordTrackingEvent({
      eventName: eventName as TrackingEventType,
      pageUrl: pageUrl || "/",
      propertyId: propertyId || null,
      propertyName: propertyName || null,
      sessionId: String(sessionId),
      referrer: referrer || request.headers.get("referer") || null,
      utmSource: utmSource || null,
      utmMedium: utmMedium || null,
      utmCampaign: utmCampaign || null,
      device: detectedDevice,
      browser: browser || null,
    });

    return NextResponse.json({ success: true, eventId: recorded.id });
  } catch (error) {
    console.error("POST /api/track error:", error);
    return NextResponse.json({ error: "Failed to process tracking event" }, { status: 500 });
  }
}
