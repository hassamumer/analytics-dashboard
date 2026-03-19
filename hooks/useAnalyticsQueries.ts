"use client";

import { useQuery } from "@tanstack/react-query";

import type {
  AnalyticsSection,
  AnalyticsSectionData,
  DashboardApiResponse,
} from "@/types/analytics";
import { useAnalyticsFilters } from "@/features/filters/analyticsFiltersStore";

import { fetchAnalyticsSection, fetchDashboard } from "@/services/analyticsService";

function liveSeedForNow() {
  // Change every ~5 seconds; small enough to feel “live”, large enough to keep it stable per fetch.
  return Math.floor(Date.now() / 5000);
}

export function useDashboardAnalytics(live: boolean) {
  const filters = useAnalyticsFilters();

  return useQuery<DashboardApiResponse>({
    queryKey: ["dashboard", filters.dateRange, filters.region, filters.category, live],
    queryFn: async () =>
      fetchDashboard(
        {
          dateRange: filters.dateRange,
          region: filters.region,
          category: filters.category,
          search: "",
        },
        live ? liveSeedForNow() : 0,
      ),
    enabled: true,
    refetchInterval: live ? 5000 : false,
  });
}

export function useAnalyticsSection(section: AnalyticsSection, live: boolean) {
  const filters = useAnalyticsFilters();

  return useQuery<AnalyticsSectionData>({
    queryKey: ["section", section, filters.dateRange, filters.region, filters.category, live],
    queryFn: async () =>
      fetchAnalyticsSection(
        {
          dateRange: filters.dateRange,
          region: filters.region,
          category: filters.category,
          search: "",
        },
        section,
        live ? liveSeedForNow() : 0,
      ),
    enabled: true,
    refetchInterval: live ? 5000 : false,
  });
}

