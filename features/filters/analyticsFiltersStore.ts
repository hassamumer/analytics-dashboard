"use client";

import * as React from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  Category,
  DateRange,
  DateRangePreset,
  GlobalAnalyticsFilters,
  Region,
} from "@/types/analytics";

function toIsoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

function shiftDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function buildDateRange(preset: DateRangePreset, start?: string, end?: string): DateRange {
  if (preset === "custom") {
    const sd = start ?? toIsoDate(shiftDays(-6));
    const ed = end ?? toIsoDate(new Date());
    return { preset, startDate: sd, endDate: ed };
  }
  if (preset === "last_7_days") {
    return { preset, startDate: toIsoDate(shiftDays(-6)), endDate: toIsoDate(new Date()) };
  }
  // last_30_days
  return { preset, startDate: toIsoDate(shiftDays(-29)), endDate: toIsoDate(new Date()) };
}

export type AnalyticsFiltersState = GlobalAnalyticsFilters & {
  setPreset: (preset: DateRangePreset) => void;
  setCustomDates: (startDate: string, endDate: string) => void;
  setRegion: (region: Region) => void;
  setCategory: (category: Category) => void;
  setSearch: (search: string) => void;
  reset: () => void;
};

const initialDateRange = buildDateRange("last_7_days");

const DEFAULTS: GlobalAnalyticsFilters = {
  dateRange: initialDateRange,
  region: "global",
  category: "all",
  search: "",
};

export const useAnalyticsFilters = create<AnalyticsFiltersState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      setPreset: (preset) =>
        set((s) => ({
          // Keep current region/category/search, but update the date range.
          ...s,
          dateRange: buildDateRange(preset),
        })),
      setCustomDates: (startDate, endDate) =>
        set((s) => ({
          ...s,
          dateRange: buildDateRange("custom", startDate, endDate),
        })),
      setRegion: (region) => set({ region }),
      setCategory: (category) => set({ category }),
      setSearch: (search) => set({ search }),
      reset: () => set(DEFAULTS),
    }),
    { name: "analytics-filters-v1" },
  ),
);

export function useFiltersSnapshot() {
  // Helpful for memo deps (avoid stale closures).
  return React.useSyncExternalStore(
    useAnalyticsFilters.subscribe,
    useAnalyticsFilters.getState,
  );
}

