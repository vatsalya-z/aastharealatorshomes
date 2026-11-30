import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, ADMIN_COOKIE_NAME } from "@/lib/admin/auth";
import {
  getDashboardSummary,
  getTrafficChartData,
  getEnquiryChartData,
  getEnquirySourceDistribution,
  getPropertyAnalytics,
  getTrafficSourcesDistribution,
  getRecentActivity,
} from "@/lib/admin/analytics";
import { getAllEnquiries } from "@/lib/admin/db";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const user = await verifyAdminToken(token);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const days = parseInt(searchParams.get("days") || "7", 10);

  const summary = getDashboardSummary();
  const trafficChart = getTrafficChartData(days);
  const enquiryChart = getEnquiryChartData(days);
  const enquirySources = getEnquirySourceDistribution();
  const topProperties = getPropertyAnalytics().slice(0, 5);
  const trafficSources = getTrafficSourcesDistribution();
  const recentEnquiries = getAllEnquiries().slice(0, 6);
  const recentActivity = getRecentActivity(10);

  return NextResponse.json({
    summary,
    trafficChart,
    enquiryChart,
    enquirySources,
    topProperties,
    trafficSources,
    recentEnquiries,
    recentActivity,
  });
}
