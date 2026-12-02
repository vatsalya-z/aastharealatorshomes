import React, { Suspense } from "react";
import { connection } from "next/server";
import {
  getDailyVisitsAndEnquiriesData,
  getPropertyVisitsReport,
} from "@/lib/admin/propertyVisits";
import { DashboardClient } from "./DashboardClient";

async function DashboardWithLiveVisits() {
  await connection();
  const report = getPropertyVisitsReport(10);
  const chartData = getDailyVisitsAndEnquiriesData(90);
  return <DashboardClient propertyVisitsReport={report} chartData={chartData} />;
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm font-medium text-slate-500">
          Loading dashboard...
        </div>
      }
    >
      <DashboardWithLiveVisits />
    </Suspense>
  );
}
