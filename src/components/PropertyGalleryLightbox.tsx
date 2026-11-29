"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { IconChevronLeft, IconChevronRight, IconX } from "@/components/Icons";

interface PropertyGalleryLightboxProps {
  images: { src: string; alt: string; title?: string }[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
}

export function PropertyGalleryLightbox({
  images,
  initialIndex = 0,
  isOpen,
  onClose,
}: PropertyGalleryLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  }, [images.length]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
  }, [images.length]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleNext, handlePrev, onClose]);

  if (!isOpen || images.length === 0) return null;

  const current = images[currentIndex] || images[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-md"
    >
      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25"
        aria-label="Close Lightbox"
      >
        <IconX className="h-6 w-6" />
      </button>

      {/* Prev button */}
      {images.length > 1 && (
        <button
          type="button"
          onClick={handlePrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25"
          aria-label="Previous Image"
        >
          <IconChevronLeft className="h-7 w-7" />
        </button>
      )}

      {/* Next button */}
      {images.length > 1 && (
        <button
          type="button"
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25"
          aria-label="Next Image"
        >
          <IconChevronRight className="h-7 w-7" />
        </button>
      )}

      {/* Main Image Container */}
      <div className="relative max-h-[85vh] max-w-[90vw] flex flex-col items-center justify-center">
        <div className="relative h-[65vh] w-[85vw] max-w-5xl overflow-hidden rounded-2xl bg-black">
          <Image
            src={current.src}
            alt={current.alt || "Property view"}
            fill
            className="object-contain"
            sizes="(max-width: 1200px) 100vw, 1200px"
            priority
          />
        </div>

        {/* Caption & Counter */}
        <div className="mt-4 flex items-center justify-between w-full max-w-5xl px-2 text-white">
          <span className="text-sm font-medium text-white/90">
            {current.title || current.alt}
          </span>
          <span className="text-xs font-mono text-white/60">
            {currentIndex + 1} of {images.length}
          </span>
        </div>
      </div>
    </div>
  );
}
