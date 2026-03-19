export type Region = "global" | "na" | "emea" | "apac" | "latam";

export type Category = "all" | "saas" | "mobile" | "enterprise" | "api";

export type AnalyticsSection = "revenue" | "users" | "traffic";

export type DateRangePreset = "last_7_days" | "last_30_days" | "custom";

export interface DateRange {
  preset: DateRangePreset;
  startDate: string; // ISO date: YYYY-MM-DD
  endDate: string; // ISO date: YYYY-MM-DD
}

export interface GlobalAnalyticsFilters {
  dateRange: DateRange;
  region: Region;
  category: Category;
  search: string;
}

export interface KpiCardData {
  label: string;
  value: string;
  delta?: { value: number; label: string };
  icon: "revenue" | "users" | "conversion" | "sessions";
}

export interface RevenuePoint {
  date: string; // YYYY-MM-DD
  revenue: number;
}

export interface UserGrowthPoint {
  date: string;
  users: number;
}

export interface TrafficSourcePoint {
  name: string;
  value: number; // percent 0-100
}

export interface RevenueBreakdownRow {
  segment: string; // product/category or region
  revenue: number;
}

export interface UserRow {
  id: string;
  user: string;
  email: string;
  country: string;
  revenue: number;
  status: "Active" | "Trial" | "Churned";
}

export interface AnalyticsSectionBreakdown {
  rows: Array<{ segment: string; value: number }>;
  topInsight: { title: string; body: string };
  comparison: Array<{ label: string; value: string }>;
}

export interface DashboardApiResponse {
  kpis: {
    revenue: number;
    users: number;
    conversionRate: number; // 0-1
    activeSessions: number;
    revenueDeltaPct: number;
    usersDeltaPct: number;
    conversionDeltaPct: number;
    sessionsDeltaPct: number;
  };
  revenueSeries: RevenuePoint[];
  userGrowthSeries: UserGrowthPoint[];
  trafficSources: TrafficSourcePoint[];
  usersTable: UserRow[];
  tableTotal: number;
}

export type SectionKind = AnalyticsSection;

export interface AnalyticsSectionData {
  kind: SectionKind;
  series: {
    primary: RevenuePoint[] | UserGrowthPoint[];
    secondary?: Array<{ label: string; value: number }>;
  };
  breakdown: AnalyticsSectionBreakdown;
  kpis: {
    primaryMetric: string;
    primaryMetricDeltaPct: number;
    secondaryMetric: string;
    secondaryMetricDeltaPct: number;
  };
}


