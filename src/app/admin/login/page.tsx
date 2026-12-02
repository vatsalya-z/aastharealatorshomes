"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { IconCheck, IconShieldCheck } from "@/components/Icons";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [devFillSuccess, setDevFillSuccess] = useState(false);

  // Show quick-fill button locally or when explicitly enabled for UAT via env flag
  const isDevMode = process.env.NODE_ENV !== "production";
  const isUatQuickLoginEnabled = process.env.NEXT_PUBLIC_ENABLE_UAT_LOGIN === "true";
  const showQuickFill = isDevMode || isUatQuickLoginEnabled;

  const handleFillDev = () => {
    if (!showQuickFill) return;
    setEmail(process.env.NEXT_PUBLIC_UAT_EMAIL || "admin@aastharealatorshomes.com");
    setPassword(process.env.NEXT_PUBLIC_UAT_PASSWORD || "Admin@Aastha2026!");
    setDevFillSuccess(true);
    setErrorMessage("");
    setTimeout(() => setDevFillSuccess(false), 3000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (!email.trim()) {
      setErrorMessage("Please enter your admin email address.");
      return;
    }

    if (!password) {
      setErrorMessage("Please enter your admin password.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Authentication failed. Please check your credentials.");
      }

      // Check for redirect query param
      const urlParams = new URLSearchParams(window.location.search);
      const redirectTarget = urlParams.get("from") || "/admin/dashboard";

      router.push(redirectTarget);
      router.refresh();
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to sign in. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F2A4A] via-[#163A63] to-[#0A1D33] flex flex-col justify-center py-10 sm:px-6 lg:px-8 text-white font-sans px-4 safe-top safe-bottom">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Brand Logo */}
        <div className="mx-auto flex justify-center mb-3">
          <Image
            src="/images/logo-light.png"
            alt="Aastha Realators Homes"
            width={240}
            height={55}
            className="h-12 w-auto object-contain"
            priority
          />
        </div>
        <p className="mt-1 text-xs sm:text-sm text-amber-300 font-semibold tracking-wider uppercase">
          Executive Admin &amp; CRM Console
        </p>
      </div>

      <div className="mt-7 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-7 px-5 shadow-2xl rounded-3xl sm:px-10 text-slate-900 border border-white/20">
          <div className="mb-6 pb-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Admin Authentication</h2>
              <p className="text-xs text-slate-500 font-medium">Authorized personnel login only</p>
            </div>
            <IconShieldCheck className="h-6 w-6 text-emerald-600" />
          </div>

          {/* Error Alert */}
          {errorMessage && (
            <div
              role="alert"
              className="mb-5 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs sm:text-sm font-semibold text-rose-700 flex items-center gap-2"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-200 text-rose-800 text-xs font-bold">
                !
              </span>
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Dev Autofill Alert */}
          {devFillSuccess && (
            <div
              role="status"
              className="mb-5 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs sm:text-sm font-semibold text-emerald-700 flex items-center gap-2"
            >
              <IconCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Development credentials loaded! Click &quot;Sign In to Dashboard&quot;.</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Admin Email Address
              </label>
              <div className="relative">
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@aastharealatorshomes.com"
                  autoComplete="email"
                  required
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A] focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="admin-password" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="min-h-[36px] px-2 text-xs font-semibold text-[#0F2A4A] hover:underline bg-white cursor-pointer"
                >
                  {showPassword ? "Hide" : "Show"} Password
                </button>
              </div>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  required
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F2A4A] focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Login Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full min-h-[48px] rounded-xl bg-[#0F2A4A] hover:bg-[#163A63] text-white py-3 text-sm font-extrabold shadow-md hover:shadow-lg transition-colors cursor-pointer disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="motion-safe:animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Sign In to Dashboard</span>
              )}
            </button>

            {/* Quick Autofill Button (Local Dev or UAT env flag) */}
            {showQuickFill && (
              <div className="pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleFillDev}
                  className="w-full min-h-[44px] rounded-xl border-2 border-dashed border-amber-400/80 bg-amber-50 hover:bg-amber-100/70 text-slate-900 py-2.5 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>{isDevMode ? "⚡ Fill with Dev" : "⚡ Fill UAT Credentials"}</span>
                </button>
                <p className="mt-1.5 text-xs text-center text-slate-400">
                  {isDevMode
                    ? "Development mode only • Auto-populates test credentials"
                    : "UAT mode enabled • Remove NEXT_PUBLIC_ENABLE_UAT_LOGIN before go-live"}
                </p>
              </div>
            )}
          </form>

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <Link
              href="/"
              className="text-xs font-semibold text-slate-500 hover:text-[#0F2A4A] transition-colors inline-flex items-center gap-1"
            >
              <span>&larr; Return to Public Website</span>
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Aastha Realators Homes &copy; {new Date().getFullYear()} • All Rights Reserved.
        </p>
      </div>
    </div>
  );
}
