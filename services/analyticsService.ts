import type {
  AnalyticsSection,
  AnalyticsSectionData,
  DashboardApiResponse,
  GlobalAnalyticsFilters,
} from "@/types/analytics";

import { generateDashboardData, generateSectionData } from "@/data/mockAnalytics";

function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function randomLatencyMs(seed: number) {
  const t = (seed % 997) / 997;
  return Math.round(250 + 550 * t);
}

export async function fetchDashboard(filters: GlobalAnalyticsFilters, liveSeed: number): Promise<DashboardApiResponse> {
  const ms = randomLatencyMs(liveSeed);
  await delay(ms);
  return generateDashboardData(filters, liveSeed) as DashboardApiResponse;
}

export async function fetchAnalyticsSection(
  filters: GlobalAnalyticsFilters,
  section: AnalyticsSection,
  liveSeed: number,
): Promise<AnalyticsSectionData> {
  const ms = randomLatencyMs(liveSeed + section.length * 77);
  await delay(ms);
  return generateSectionData(filters, section, liveSeed);
}

