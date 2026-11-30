"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Property } from "@/types/property";
import rawProperties from "@/data/all_properties.json";
import { recordEvent } from "@/lib/tracking";

const ALL_PROPERTIES = rawProperties as unknown as Property[];
const STORAGE_KEY = "aastha_compare_properties";
const MAX_COMPARE_COUNT = 4;
const DEFAULT_COMPARE_SLUGS = ["county-clove", "experion-saatori"];

interface CompareContextType {
  selectedSlugs: string[];
  selectedProperties: Property[];
  allProperties: Property[];
  isInCompare: (slug: string) => boolean;
  addToCompare: (slug: string) => boolean;
  removeFromCompare: (slug: string) => void;
  toggleCompare: (slug: string) => void;
  replaceInCompare: (oldSlug: string, newSlug: string) => boolean;
  setCompareProperties: (slugs: string[]) => void;
  clearCompare: () => void;
  toastMessage: string | null;
  clearToast: () => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  // Stable initial state for both SSR and initial client hydration
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(DEFAULT_COMPARE_SLUGS);

  // Hydrate from localStorage safely after mount to prevent hydration mismatch
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length >= 2) {
          const valid = parsed
            .filter((slug: string) => ALL_PROPERTIES.some((p) => p.slug === slug))
            .slice(0, MAX_COMPARE_COUNT);
          if (valid.length >= 2) {
            setTimeout(() => {
              setSelectedSlugs(valid);
            }, 0);
            return;
          }
        }
      }
      // If nothing stored or fewer than 2 properties, ensure benchmark pair is active
      setTimeout(() => {
        setSelectedSlugs(DEFAULT_COMPARE_SLUGS);
      }, 0);
    } catch (e) {
      console.warn("Failed to read comparison state from localStorage", e);
    }
  }, []);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync to localStorage
  const saveToStorage = (slugs: string[]) => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs));
    } catch (e) {
      console.warn("Failed to persist comparison state", e);
    }
  };

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const clearToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const isInCompare = useCallback(
    (slug: string) => {
      return selectedSlugs.includes(slug);
    },
    [selectedSlugs]
  );

  const addToCompare = useCallback(
    (slug: string): boolean => {
      if (selectedSlugs.includes(slug)) {
        showToast("Property is already in your comparison list.");
        return false;
      }

      if (selectedSlugs.length >= MAX_COMPARE_COUNT) {
        showToast("You can compare up to 4 properties at a time. Remove a property to add another.");
        return false;
      }

      const updated = [...selectedSlugs, slug];
      setSelectedSlugs(updated);
      saveToStorage(updated);
      recordEvent("compare_selected", { propertyId: slug });
      showToast("Added to comparison list.");
      return true;
    },
    [selectedSlugs, showToast]
  );

  const removeFromCompare = useCallback(
    (slug: string) => {
      const updated = selectedSlugs.filter((s) => s !== slug);
      setSelectedSlugs(updated);
      saveToStorage(updated);
      showToast("Removed from comparison list.");
    },
    [selectedSlugs, showToast]
  );

  const toggleCompare = useCallback(
    (slug: string) => {
      if (isInCompare(slug)) {
        removeFromCompare(slug);
      } else {
        addToCompare(slug);
      }
    },
    [isInCompare, removeFromCompare, addToCompare]
  );

  const clearCompare = useCallback(() => {
    setSelectedSlugs([]);
    saveToStorage([]);
    showToast("Comparison list cleared.");
  }, [showToast]);

  const replaceInCompare = useCallback(
    (oldSlug: string, newSlug: string): boolean => {
      if (oldSlug === newSlug) return true;
      if (selectedSlugs.includes(newSlug)) {
        showToast("Property is already in your comparison list.");
        return false;
      }
      const index = selectedSlugs.indexOf(oldSlug);
      if (index === -1) {
        return addToCompare(newSlug);
      }
      const updated = [...selectedSlugs];
      updated[index] = newSlug;
      setSelectedSlugs(updated);
      saveToStorage(updated);
      showToast("Updated property in comparison.");
      return true;
    },
    [selectedSlugs, addToCompare, showToast]
  );

  const setCompareProperties = useCallback(
    (slugs: string[]) => {
      const valid = slugs
        .filter((slug) => ALL_PROPERTIES.some((p) => p.slug === slug))
        .slice(0, MAX_COMPARE_COUNT);
      setSelectedSlugs(valid);
      saveToStorage(valid);
      showToast(`Loaded ${valid.length} properties for comparison.`);
    },
    [showToast]
  );

  // Map slugs to full property objects
  const selectedProperties = useMemo(() => {
    return selectedSlugs
      .map((slug) => ALL_PROPERTIES.find((p) => p.slug === slug))
      .filter((p): p is Property => Boolean(p));
  }, [selectedSlugs]);

  const value = useMemo(
    () => ({
      selectedSlugs,
      selectedProperties,
      allProperties: ALL_PROPERTIES,
      isInCompare,
      addToCompare,
      removeFromCompare,
      toggleCompare,
      replaceInCompare,
      setCompareProperties,
      clearCompare,
      toastMessage,
      clearToast,
    }),
    [
      selectedSlugs,
      selectedProperties,
      isInCompare,
      addToCompare,
      removeFromCompare,
      toggleCompare,
      replaceInCompare,
      setCompareProperties,
      clearCompare,
      toastMessage,
      clearToast,
    ]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error("useCompare must be used within a CompareProvider");
  }
  return context;
}
