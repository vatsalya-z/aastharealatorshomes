import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, ADMIN_COOKIE_NAME } from "@/lib/admin/auth";
import {
  getPropertyAnalytics,
  getTrafficChartData,
  getTrafficSourcesDistribution,
  getDeviceDistribution,
  getTopVisitedPages,
  getDashboardSummary,
} from "@/lib/admin/analytics";
import { getAllEvents } from "@/lib/admin/db";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const user = await verifyAdminToken(token);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const filter = searchParams.get("filter") || "30";
  const days = filter === "today" ? 1 : filter === "yesterday" ? 2 : parseInt(filter, 10) || 30;

  const propertyMetrics = getPropertyAnalytics(days);
  const trafficChart = getTrafficChartData(days);
  const trafficSources = getTrafficSourcesDistribution();
  const deviceDistribution = getDeviceDistribution();
  const topPages = getTopVisitedPages(10);
  const summary = getDashboardSummary();

  // Anonymous visitor sessions
  const events = getAllEvents();
  const sessionMap = new Map<string, { sessionId: string; firstSeen: string; lastSeen: string; pageViews: number; device: string; referrer?: string | null }>();

  for (const e of events) {
    if (!sessionMap.has(e.sessionId)) {
      sessionMap.set(e.sessionId, {
        sessionId: e.sessionId,
        firstSeen: e.timestamp,
        lastSeen: e.timestamp,
        pageViews: 1,
        device: e.device,
        referrer: e.referrer,
      });
    } else {
      const s = sessionMap.get(e.sessionId)!;
      s.pageViews++;
      s.lastSeen = e.timestamp;
    }
  }

  const sessions = Array.from(sessionMap.values()).reverse().slice(0, 30);

  return NextResponse.json({
    propertyMetrics,
    trafficChart,
    trafficSources,
    deviceDistribution,
    topPages,
    summary,
    sessions,
  });
}
