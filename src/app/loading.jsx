export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page content"
      className="min-h-screen w-full bg-slate-50/60 flex flex-col justify-between"
    >
      {/* Top Navbar Skeleton Placeholder */}
      <div className="w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-slate-200 animate-pulse" />
          <div className="space-y-1">
            <div className="h-4 w-32 rounded bg-slate-200 animate-pulse" />
            <div className="h-2.5 w-20 rounded bg-slate-100 animate-pulse" />
          </div>
        </div>
        <div className="hidden md:flex items-center gap-4">
          <div className="h-3.5 w-16 rounded bg-slate-200 animate-pulse" />
          <div className="h-3.5 w-20 rounded bg-slate-200 animate-pulse" />
          <div className="h-3.5 w-16 rounded bg-slate-200 animate-pulse" />
          <div className="h-3.5 w-20 rounded bg-slate-200 animate-pulse" />
        </div>
        <div className="h-9 w-28 rounded-full bg-slate-200 animate-pulse" />
      </div>

      {/* Main Center Loading Hero Indicator */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12 sm:py-16">
        <div className="max-w-md w-full mx-auto text-center flex flex-col items-center">
          {/* Dual-Ring Premium Real Estate Spinner */}
          <div className="relative flex items-center justify-center mb-6">
            {/* Outer Slow Ring */}
            <div
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-full border-4 border-slate-200 border-t-[#0F2A4A] animate-spin"
              style={{ animationDuration: "1.1s" }}
            />
            {/* Inner Fast Accent Ring */}
            <div
              className="absolute h-10 w-10 sm:h-12 sm:w-12 rounded-full border-3 border-transparent border-t-[#D4A017] border-b-[#D4A017] animate-spin"
              style={{ animationDuration: "0.75s", animationDirection: "reverse" }}
            />
            {/* Center Brand Monogram Badge */}
            <div className="absolute h-6 w-6 rounded-full bg-[#0F2A4A] flex items-center justify-center shadow-xs">
              <span className="text-[9px] font-black tracking-tight text-[#D4A017]">A</span>
            </div>
          </div>

          {/* Shimmering Trust Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200/80 mb-3 shadow-2xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4A017] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D4A017]" />
            </span>
            <span className="text-[11px] font-bold text-slate-700 tracking-wide uppercase">
              Aastha Realators Homes
            </span>
          </div>

          {/* Heading */}
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Loading Real Estate Intelligence
          </h2>

          {/* Microcopy for Slow Connections */}
          <p className="mt-2 text-xs sm:text-sm text-slate-500 max-w-xs leading-relaxed">
            Fetching verified UP-RERA properties, price trends &amp; corridor analytics.
          </p>

          {/* Subtle Progress Bar */}
          <div className="w-48 sm:w-60 h-1.5 bg-slate-200 rounded-full mt-5 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#0F2A4A] via-[#D4A017] to-[#0F2A4A] w-full rounded-full animate-pulse" />
          </div>

          <span className="sr-only">Loading, please wait...</span>
        </div>

        {/* Property Card Skeleton Grid (Gives immediate context on slow networks) */}
        <div className="w-full max-w-6xl mx-auto mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-4 opacity-50 pointer-events-none">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4 shadow-2xs animate-pulse"
            >
              <div className="aspect-16/10 w-full rounded-xl bg-slate-200" />
              <div className="space-y-2 pt-1">
                <div className="h-4 w-3/4 rounded bg-slate-200" />
                <div className="h-3 w-1/2 rounded bg-slate-100" />
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div className="h-4 w-24 rounded bg-slate-200" />
                <div className="h-7 w-20 rounded-full bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Bottom Subtle Indicator */}
      <footer className="w-full py-4 text-center border-t border-slate-200/60 bg-white/40">
        <p className="text-[11px] text-slate-400 font-medium">
          Optimized for low-bandwidth &amp; mobile network connections • Aastha Realators Homes
        </p>
      </footer>
    </div>
  );
}
