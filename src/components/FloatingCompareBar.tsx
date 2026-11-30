"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCompare } from "@/context/CompareContext";
import { IconArrowRight, IconCompare, IconPlus, IconX } from "@/components/Icons";

export function FloatingCompareBar() {
  const pathname = usePathname();
  const { selectedProperties, removeFromCompare, clearCompare, toastMessage, clearToast } = useCompare();

  // Hide completely inside Admin Panel
  if (pathname?.startsWith("/admin")) return null;

  // If on the /compare page itself, we can collapse or show a minimal state,
  // but if count === 0, keep completely hidden.
  const count = selectedProperties.length;

  return (
    <>
      {/* Toast Notification Notification Banner */}
      {toastMessage && (
        <aside
          aria-live="polite"
          aria-atomic="true"
          className="fixed top-20 right-4 sm:right-6 z-50 max-w-sm rounded-2xl border border-primary/20 bg-white/95 p-4 text-xs font-semibold text-foreground shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-4 duration-300"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <IconCompare className="h-3.5 w-3.5" />
              </span>
              <span>{toastMessage}</span>
            </div>
            <button
              type="button"
              onClick={clearToast}
              className="text-muted-foreground hover:text-foreground"
            >
              <IconX className="h-3.5 w-3.5" />
            </button>
          </div>
        </aside>
      )}

      {/* Floating Comparison Dock at bottom (above bottom tab bar on mobile) */}
      {count > 0 && pathname !== "/compare" && (
        <div className="fixed bottom-[calc(72px+env(safe-area-inset-bottom,0px))] md:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[95vw] max-w-4xl animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div className="rounded-3xl border border-border bg-primary/95 p-3.5 sm:p-4 text-white shadow-xs backdrop-blur-xl">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
              {/* Left: Count and Thumbnails */}
              <div className="flex items-center gap-3 overflow-x-auto max-w-full py-1">
                <div className="shrink-0 flex flex-col justify-center pr-2 border-r border-white/15">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
                    Comparing
                  </span>
                  <span className="text-xs font-bold text-white">
                    {count} of 4 Units
                  </span>
                </div>

                {/* Property Thumbnails */}
                <div className="flex items-center gap-2">
                  {selectedProperties.map((p) => (
                    <div
                      key={p.slug}
                      className="group relative flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 p-1.5 pr-2.5 backdrop-blur-sm transition-all hover:bg-white/20 shrink-0"
                    >
                      <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-black">
                        <Image
                          src={p.image || "/images/properties/default-prop.jpg"}
                          alt={p.name}
                          fill
                          className="object-cover"
                        />
                      </div>

                      <div className="max-w-[100px] sm:max-w-[120px]">
                        <span className="block text-[11px] font-bold text-white truncate">
                          {p.name}
                        </span>
                        <span className="block text-[9px] text-white/70 truncate">
                          {p.priceRangeLabel}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromCompare(p.slug);
                        }}
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20 text-white transition-colors hover:bg-rose-600"
                        title={`Remove ${p.name}`}
                        aria-label={`Remove ${p.name}`}
                      >
                        <IconX className="h-3 w-3" />
                      </button>
                    </div>
                  ))}

                  {/* Add more placeholder slot if < 4 */}
                  {count < 4 && (
                    <Link
                      href="/properties"
                      className="flex h-11 items-center gap-1.5 rounded-2xl border border-dashed border-white/30 bg-white/5 px-3 text-[11px] font-semibold text-white/80 hover:border-white hover:bg-white/15 hover:text-white transition-colors shrink-0"
                    >
                      <IconPlus className="h-3.5 w-3.5" />
                      Add More
                    </Link>
                  )}
                </div>
              </div>

              {/* Right: Compare Now CTA & Clear All */}
              <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={clearCompare}
                  className="rounded-full px-3 py-2 text-xs font-semibold text-white/70 hover:text-white transition-colors"
                >
                  Clear All
                </button>

                <Link
                  href="/compare"
                  className="btn-accent-gold inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:-translate-y-0.5 transition-all"
                >
                  <IconCompare className="h-4 w-4 text-accent" />
                  Compare Now ({count})
                  <IconArrowRight className="h-3.5 w-3.5 text-white" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
