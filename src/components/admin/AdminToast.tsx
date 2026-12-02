"use client";

import React from "react";
import { IconCheck, IconX } from "@/components/Icons";

export interface ToastState {
  type: "success" | "error";
  message: string;
}

interface AdminToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

export function AdminToast({ toast, onDismiss }: AdminToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:max-w-sm z-50"
    >
      <div
        className={`rounded-2xl border px-4 py-3 shadow-lg flex items-center justify-between gap-3 ${
          toast.type === "success"
            ? "bg-emerald-700 border-emerald-800 text-white"
            : "bg-rose-700 border-rose-800 text-white"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20">
            {toast.type === "success" ? (
              <IconCheck className="h-3.5 w-3.5" />
            ) : (
              <span className="text-xs font-extrabold">!</span>
            )}
          </span>
          <span className="text-sm font-bold truncate">{toast.message}</span>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer"
        >
          <IconX className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
