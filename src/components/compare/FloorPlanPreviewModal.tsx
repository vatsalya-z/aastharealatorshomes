"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Property, FloorPlan } from "@/types/property";
import {
  IconX,
  IconChevronLeft,
  IconChevronRight,
  IconPlus,
  IconMinus,
  IconRotateCw,
  IconWhatsApp,
  IconArrowRight,
  IconBuilding,
} from "@/components/Icons";

interface FloorPlanPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: Property | null;
  floorPlans: FloorPlan[];
  initialIndex?: number;
}

export function FloorPlanPreviewModal({
  isOpen,
  onClose,
  property,
  floorPlans,
  initialIndex = 0,
}: FloorPlanPreviewModalProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  const [prevSyncKey, setPrevSyncKey] = useState({ isOpen, initialIndex });
  if (prevSyncKey.isOpen !== isOpen || prevSyncKey.initialIndex !== initialIndex) {
    setPrevSyncKey({ isOpen, initialIndex });
    setCurrentIndex(initialIndex);
    setZoomLevel(1);
    setPan({ x: 0, y: 0 });
  }

  // Prevent background scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const handlePrev = useCallback(() => {
    if (floorPlans.length <= 1) return;
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : floorPlans.length - 1));
    setZoomLevel(1);
    setPan({ x: 0, y: 0 });
  }, [floorPlans.length]);

  const handleNext = useCallback(() => {
    if (floorPlans.length <= 1) return;
    setCurrentIndex((prev) => (prev < floorPlans.length - 1 ? prev + 1 : 0));
    setZoomLevel(1);
    setPan({ x: 0, y: 0 });
  }, [floorPlans.length]);

  const zoomIn = () => {
    setZoomLevel((prev) => Math.min(3, Math.round((prev + 0.35) * 100) / 100));
  };

  const zoomOut = () => {
    setZoomLevel((prev) => {
      const next = Math.max(1, Math.round((prev - 0.35) * 100) / 100);
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const resetZoom = () => {
    setZoomLevel(1);
    setPan({ x: 0, y: 0 });
  };

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "+" || e.key === "=") zoomIn();
      if (e.key === "-") zoomOut();
      if (e.key === "0") resetZoom();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleNext, handlePrev, onClose]);

  // Drag handlers for pan when zoomed
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel <= 1) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || zoomLevel <= 1) return;
    setPan({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch handlers for mobile
  const touchStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const handleTouchStart = (e: React.TouchEvent) => {
    if (zoomLevel <= 1 || e.touches.length !== 1) return;
    setIsDragging(true);
    touchStartRef.current = {
      x: e.touches[0].clientX - pan.x,
      y: e.touches[0].clientY - pan.y,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || zoomLevel <= 1 || e.touches.length !== 1) return;
    setPan({
      x: e.touches[0].clientX - touchStartRef.current.x,
      y: e.touches[0].clientY - touchStartRef.current.y,
    });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  if (!isOpen || !property || floorPlans.length === 0) return null;

  const currentPlan = floorPlans[currentIndex] || floorPlans[0];
  const carpetEfficiency =
    currentPlan?.carpetAreaSqFt && currentPlan?.areaSqFt
      ? Math.round((currentPlan.carpetAreaSqFt / currentPlan.areaSqFt) * 100)
      : null;

  const whatsappMessage = encodeURIComponent(
    `Hello Aastha Realators, I am reviewing the ${currentPlan?.config} (${currentPlan?.areaSqFt || ""} sq.ft) floor plan for ${property.name}. Please share detailed payment plan & arrange a layout inspection.`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${property.name} ${currentPlan.config} Floor Plan Preview`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-2 sm:p-4 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col w-full max-w-6xl h-[95vh] sm:h-[90vh] rounded-2xl sm:rounded-3xl bg-[#081523] border border-white/15 text-white overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* MODAL HEADER */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-white/10 bg-[#0B1E32]/95 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/20 text-accent shrink-0">
              <IconBuilding className="h-5 w-5 text-accent" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-accent truncate">
                  {property.builder?.name || "Verified Builder"}
                </span>
                <span className="text-white/30">•</span>
                <span className="text-[10px] sm:text-xs text-slate-300 truncate">
                  {property.locality ? `${property.locality}, ` : ""}{property.city}
                </span>
              </div>
              <h3 className="text-sm sm:text-lg font-extrabold text-white truncate leading-tight">
                {property.name} – {currentPlan.config} Architectural Plan
              </h3>
            </div>
          </div>

          {/* Controls: Zoom & Close */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Zoom Controls */}
            <div className="hidden sm:flex items-center bg-white/10 rounded-full p-0.5 border border-white/10 text-xs">
              <button
                type="button"
                onClick={zoomOut}
                disabled={zoomLevel <= 1}
                className="p-1.5 rounded-full hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                title="Zoom Out (-)"
                aria-label="Zoom Out"
              >
                <IconMinus className="h-3.5 w-3.5 text-white" />
              </button>
              <span className="px-2 font-mono text-[11px] font-bold text-slate-300 min-w-[48px] text-center">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                onClick={zoomIn}
                disabled={zoomLevel >= 3}
                className="p-1.5 rounded-full hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                title="Zoom In (+)"
                aria-label="Zoom In"
              >
                <IconPlus className="h-3.5 w-3.5 text-white" />
              </button>
              {zoomLevel > 1 && (
                <button
                  type="button"
                  onClick={resetZoom}
                  className="p-1.5 rounded-full hover:bg-white/20 transition-colors cursor-pointer text-accent"
                  title="Reset Zoom (0)"
                  aria-label="Reset Zoom"
                >
                  <IconRotateCw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-rose-600/80 text-white transition-colors cursor-pointer"
              title="Close (Esc)"
              aria-label="Close Floor Plan Preview"
            >
              <IconX className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* MAIN IMAGE VIEWPORT */}
        <div
          className={`relative flex-1 bg-[#050D15] overflow-hidden select-none flex items-center justify-center ${
            zoomLevel > 1
              ? isDragging
                ? "cursor-grabbing"
                : "cursor-grab"
              : "cursor-default"
          }`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Blueprint subtle background grid */}
          <div
            className="absolute inset-0 opacity-[0.04] pointer-events-none"
            style={{
              backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
              backgroundSize: "24px 24px",
            }}
          />

          {/* Navigation Arrows */}
          {floorPlans.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-2 sm:left-4 z-20 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-black/60 hover:bg-primary text-white border border-white/20 backdrop-blur-md shadow-lg transition-all active:scale-95 cursor-pointer"
                aria-label="Previous Floor Plan"
                title="Previous Layout (←)"
              >
                <IconChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-2 sm:right-4 z-20 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-black/60 hover:bg-primary text-white border border-white/20 backdrop-blur-md shadow-lg transition-all active:scale-95 cursor-pointer"
                aria-label="Next Floor Plan"
                title="Next Layout (→)"
              >
                <IconChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          {/* Image Container with Zoom & Pan */}
          <div
            className="relative w-full h-full max-w-4xl max-h-[72vh] p-4 flex items-center justify-center transition-transform duration-75"
            style={{
              transform: `scale(${zoomLevel}) translate(${pan.x / zoomLevel}px, ${pan.y / zoomLevel}px)`,
              transformOrigin: "center center",
            }}
          >
            {currentPlan?.image ? (
              <div className="relative w-full h-full">
                <Image
                  src={currentPlan.image}
                  alt={`${property.name} ${currentPlan.config} Floor Plan Drawing`}
                  fill
                  className="object-contain"
                  sizes="(max-width: 1200px) 95vw, 1100px"
                  priority
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-8 text-slate-400">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 border border-white/10 mb-3 text-slate-400">
                  <IconBuilding className="h-8 w-8" />
                </div>
                <h4 className="text-base font-bold text-white">Floor Plan Drawing Available on Request</h4>
                <p className="text-xs text-slate-400 max-w-sm mt-1">
                  The verified architectural layout for {currentPlan.config} ({currentPlan.areaSqFt} sq.ft) can be dispatched directly to your WhatsApp or email.
                </p>
              </div>
            )}
          </div>

          {/* Mobile Zoom Notice */}
          {zoomLevel > 1 && (
            <div className="sm:hidden absolute top-3 left-1/2 -translate-x-1/2 bg-black/75 px-3 py-1 rounded-full text-[10px] text-slate-300 backdrop-blur-xs pointer-events-none">
              Drag to pan • {Math.round(zoomLevel * 100)}%
            </div>
          )}

          {/* Floating Key Specs Badge */}
          <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-10 flex flex-wrap items-center gap-2 pointer-events-none">
            <span className="rounded-full bg-primary/90 backdrop-blur-md px-3 py-1 text-xs font-bold text-white border border-white/15 shadow-md">
              {currentPlan.config}
            </span>
            {currentPlan.areaSqFt && (
              <span className="rounded-full bg-black/70 backdrop-blur-md px-3 py-1 text-xs font-semibold text-slate-200 border border-white/10">
                {currentPlan.areaSqFt.toLocaleString("en-IN")} sq.ft Super Area
              </span>
            )}
            {carpetEfficiency && (
              <span className="hidden sm:inline-flex rounded-full bg-emerald-950/80 backdrop-blur-md px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/30">
                {carpetEfficiency}% Carpet Efficiency
              </span>
            )}
          </div>

          {/* Quick Counter */}
          <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-10 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full text-xs font-mono text-slate-300 border border-white/10">
            {currentIndex + 1} of {floorPlans.length} Layouts
          </div>
        </div>

        {/* MODAL FOOTER & SPECS STRIP */}
        <div className="border-t border-white/10 bg-[#0B1E32] p-3 sm:p-4 shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
          {/* Layout Selector Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 max-w-full md:max-w-xl">
            {floorPlans.map((fp, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={`${fp.config}-${fp.areaSqFt}-${idx}`}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx);
                    setZoomLevel(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer border ${
                    isActive
                      ? "bg-accent text-white border-accent shadow-xs scale-102"
                      : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span>{fp.config}</span>
                  {fp.areaSqFt && (
                    <span className="ml-1.5 opacity-80 text-[10px] font-normal">
                      ({fp.areaSqFt} sq.ft)
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-2 shrink-0 self-end md:self-auto w-full md:w-auto">
            <a
              href={`https://wa.me/919891321123?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 rounded-full bg-[#25D366] hover:bg-[#20ba59] px-4 py-2 text-xs font-bold text-white shadow-xs transition-all cursor-pointer"
            >
              <IconWhatsApp className="h-4 w-4" />
              <span>WhatsApp Details</span>
            </a>

            <Link
              href={`/properties/${property.slug}#enquire`}
              onClick={onClose}
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 rounded-full bg-primary hover:bg-primary-hover px-4 py-2 text-xs font-bold text-white border border-white/20 shadow-xs transition-all cursor-pointer"
            >
              <span>Book Site Visit</span>
              <IconArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
