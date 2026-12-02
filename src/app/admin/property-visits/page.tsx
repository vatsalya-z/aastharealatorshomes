import React, { Suspense } from "react";
import { connection } from "next/server";
import { getISTDate } from "@/lib/admin/db";
import { getPropertyVisitsReport } from "@/lib/admin/propertyVisits";
import { PropertyVisitsClient } from "./PropertyVisitsClient";

async function PropertyVisitsLoader() {
  await connection();
  const report = getPropertyVisitsReport(150);
  const todayIST = getISTDate();
  return <PropertyVisitsClient report={report} todayIST={todayIST} />;
}

export default function AdminPropertyVisitsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm font-medium text-slate-500">
          Loading property visits...
        </div>
      }
    >
      <PropertyVisitsLoader />
    </Suspense>
  );
}
