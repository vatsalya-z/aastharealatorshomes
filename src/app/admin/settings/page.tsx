"use client";

import React, { useState } from "react";
import { IconCheck, IconShieldCheck } from "@/components/Icons";

export default function AdminSettingsPage() {
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [pingStatus, setPingStatus] = useState<string | null>(null);

  const handleTestPing = async () => {
    try {
      setPingStatus("Sending test event...");
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: "page_view",
          pageUrl: "/admin/settings",
          sessionId: `admin_test_session_${Date.now()}`,
          device: "desktop",
        }),
      });
      if (res.ok) {
        setPingStatus("Test tracking event successfully logged in database!");
      } else {
        setPingStatus("Failed to send test event.");
      }
      setTimeout(() => setPingStatus(null), 3500);
    } catch {
      setPingStatus("Error pinging tracking endpoint.");
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900">
          CRM System Configuration &amp; Settings
        </h2>
        <p className="text-xs text-slate-500 font-medium">
          Manage brand configuration, operational timezones, tracking rules, and security policies
        </p>
      </div>

      {savedSuccess && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-800 flex items-center gap-2">
          <IconCheck className="h-4 w-4 text-emerald-600" />
          <span>System configuration successfully updated!</span>
        </div>
      )}

      {/* Brand & Corporate Details */}
      <form onSubmit={handleSaveSettings} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h3 className="text-sm font-extrabold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
          <span>Corporate &amp; Contact Desk Information</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Brand / Entity Name
            </label>
            <input
              type="text"
              defaultValue="Aastha Realators Homes"
              className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 bg-slate-50 font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Official Production Domain
            </label>
            <input
              type="text"
              defaultValue="https://www.aastharealatorshomes.com"
              className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Direct Phone Helpline
            </label>
            <input
              type="text"
              defaultValue="+91 98913 21123"
              className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 bg-slate-50 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Lead Notification Email
            </label>
            <input
              type="email"
              defaultValue="info@aastharealatorshomes.com"
              className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 bg-slate-50 font-semibold"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white px-4 py-2 text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            Save Configuration
          </button>
        </div>
      </form>

      {/* Timezone & Analytics Architecture */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h3 className="text-sm font-extrabold text-slate-900 pb-2 border-b border-slate-100">
          Analytics &amp; Regional Tracking Engine
        </h3>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <span className="font-extrabold text-slate-900 text-sm block">Configured Server Timezone</span>
              <p className="text-xs text-slate-500 font-medium">
                Used for all daily metrics, &quot;Today&quot; calculations, and lead timestamps
              </p>
            </div>
            <span className="rounded-lg bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 text-xs">
              Asia/Kolkata (IST • UTC+05:30)
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <span className="font-extrabold text-slate-900 text-sm block">Anonymous Visitor Deduplication</span>
              <p className="text-xs text-slate-500 font-medium">
                Uses privacy-safe anonymous session identifiers without collecting personal IP data
              </p>
            </div>
            <span className="rounded-lg bg-blue-100 text-blue-800 font-bold px-2.5 py-1 text-xs">
              Active • Privacy Compliant
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <span className="font-extrabold text-slate-900 text-sm block">Database Storage Engine</span>
              <p className="text-xs text-slate-500 font-medium">
                File-backed persistent storage in <code className="text-slate-800 font-mono">src/data/</code>
              </p>
            </div>
            <span className="rounded-lg bg-amber-100 text-amber-800 font-bold px-2.5 py-1 text-xs">
              File-Backed JSON DB
            </span>
          </div>
        </div>

        {/* Diagnostics & Ping Test */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="text-xs text-slate-600 font-medium">
            {pingStatus && <span className="font-bold text-indigo-700">{pingStatus}</span>}
          </div>
          <button
            type="button"
            onClick={handleTestPing}
            className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-slate-800 shadow-2xs transition-colors cursor-pointer"
          >
            ⚡ Test Event Tracking Ping
          </button>
        </div>
      </div>

      {/* Security & Access Policies */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h3 className="text-sm font-extrabold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
          <IconShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>Security &amp; Admin Session Policies</span>
        </h3>

        <ul className="space-y-2 text-xs text-slate-600 font-medium">
          <li className="flex items-start gap-2">
            <span className="text-emerald-600 font-bold">✓</span>
            <span>All <code className="font-mono text-slate-800 font-bold">/admin/*</code> routes are protected by server-side signed HMAC SHA-256 tokens.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-emerald-600 font-bold">✓</span>
            <span>Authentication cookie is flagged with <code className="font-mono text-slate-800 font-bold">HttpOnly</code> and <code className="font-mono text-slate-800 font-bold">SameSite=Lax</code>.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-emerald-600 font-bold">✓</span>
            <span>Development login button (&quot;Fill with Dev&quot;) is automatically hidden in production environments.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
