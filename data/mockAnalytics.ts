import type {
  AnalyticsSection,
  AnalyticsSectionBreakdown,
  AnalyticsSectionData,
  Category,
  DateRange,
  GlobalAnalyticsFilters,
  Region,
  RevenuePoint,
  TrafficSourcePoint,
  UserGrowthPoint,
  UserRow,
} from "@/types/analytics";

function toIsoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

function parseIsoDate(date: string) {
  // Interpreting as UTC avoids timezone drift for YYYY-MM-DD.
  const [y, m, d] = date.split("-").map((x) => Number(x));
  return new Date(Date.UTC(y, m - 1, d));
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashFilters(filters: GlobalAnalyticsFilters, liveSeed: number) {
  const s = JSON.stringify(filters) + `|live:${liveSeed}`;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function regionMultiplier(region: Region) {
  switch (region) {
    case "na":
      return 1.15;
    case "emea":
      return 1.05;
    case "apac":
      return 0.95;
    case "latam":
      return 0.75;
    default:
      return 1.0;
  }
}

function categoryMultiplier(category: Category) {
  switch (category) {
    case "saas":
      return 1.1;
    case "mobile":
      return 0.9;
    case "enterprise":
      return 1.25;
    case "api":
      return 1.05;
    default:
      return 1.0;
  }
}

function buildDates(range: DateRange) {
  const start = parseIsoDate(range.startDate);
  const end = parseIsoDate(range.endDate);
  const days = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) + 1);
  const arr: string[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + i);
    arr.push(toIsoDate(d));
  }
  return arr;
}

function pickCountry(rng: () => number) {
  const countries = [
    "United States",
    "Canada",
    "United Kingdom",
    "Germany",
    "France",
    "India",
    "Japan",
    "Brazil",
    "Mexico",
    "Spain",
    "Netherlands",
    "Australia",
  ];
  return countries[Math.floor(rng() * countries.length)] ?? "United States";
}

function pickEmail(user: string, rng: () => number) {
  const domains = ["example.com", "acme.io", "contoso.co", "globex.ai", "company.dev"];
  return `${user.toLowerCase().replace(/\s+/g, ".")}@${domains[Math.floor(rng() * domains.length)]}`;
}

function statusFromScore(score: number): UserRow["status"] {
  if (score > 0.72) return "Active";
  if (score > 0.42) return "Trial";
  return "Churned";
}

export function generateDashboardData(
  filters: GlobalAnalyticsFilters,
  liveSeed: number,
): {
  kpis: {
    revenue: number;
    users: number;
    conversionRate: number;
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
} {
  const seed = hashFilters(filters, liveSeed);
  const rng = mulberry32(seed);

  const dates = buildDates(filters.dateRange);
  const days = dates.length;

  const baseRevenue = 82000 * categoryMultiplier(filters.category) * regionMultiplier(filters.region);
  const growth = 0.010 + rng() * 0.015; // 1-2.5%
  const volatility = 0.09 + rng() * 0.06; // noise amplitude

  let lastRevenue = baseRevenue;
  const revenueSeries: RevenuePoint[] = dates.map((date, i) => {
    const trend = 1 + growth * i;
    const wave = Math.sin(i / (7 + rng() * 6)) * 0.04;
    const noise = (rng() - 0.5) * volatility;
    const revenue = Math.round(baseRevenue * trend * (1 + wave + noise));
    lastRevenue = revenue;
    return { date, revenue: Math.max(12000, revenue) };
  });

  const baseUsers = 5400 * categoryMultiplier(filters.category) * (filters.region === "global" ? 1 : 0.92);
  const userGrowth = 0.006 + rng() * 0.018;
  let users = baseUsers;
  const userGrowthSeries: UserGrowthPoint[] = dates.map((date, i) => {
    const trend = 1 + userGrowth * i;
    const noise = (rng() - 0.5) * 0.06;
    users = Math.round(baseUsers * trend * (1 + noise));
    return { date, users: Math.max(800, users) };
  });

  const activeSessions = Math.round(
    1.8 *
      userGrowthSeries[userGrowthSeries.length - 1]?.users *
      (0.75 + rng() * 0.2),
  );
  const conversionRate = clamp(0.018 + rng() * 0.012 + (rng() - 0.5) * 0.004, 0.006, 0.06);

  // Deltas compared to previous range (roughly).
  const earlierIndex = Math.max(0, days - Math.min(days, 7));
  const earlierRevenue = revenueSeries[earlierIndex]?.revenue ?? revenueSeries[0]?.revenue ?? 0;
  const earlierUsers = userGrowthSeries[earlierIndex]?.users ?? userGrowthSeries[0]?.users ?? 0;

  const revenueDeltaPct = earlierRevenue ? ((lastRevenue - earlierRevenue) / earlierRevenue) * 100 : 0;
  const usersDeltaPct = earlierUsers ? ((userGrowthSeries[userGrowthSeries.length - 1]!.users - earlierUsers) / earlierUsers) * 100 : 0;
  const conversionDeltaPct = (rng() - 0.5) * 10;
  const sessionsDeltaPct = (rng() - 0.5) * 12;

  const trafficSources = buildTrafficSources(rng, filters);

  const usersTable = buildUsersTable(rng, filters, revenueSeries);
  const tableTotal = usersTable.length;

  return {
    kpis: {
      revenue: lastRevenue,
      users: userGrowthSeries[userGrowthSeries.length - 1]?.users ?? baseUsers,
      conversionRate,
      activeSessions,
      revenueDeltaPct,
      usersDeltaPct,
      conversionDeltaPct,
      sessionsDeltaPct,
    },
    revenueSeries,
    userGrowthSeries,
    trafficSources,
    usersTable,
    tableTotal,
  };
}

function buildTrafficSources(rng: () => number, filters: GlobalAnalyticsFilters): TrafficSourcePoint[] {
  const sources = ["Organic Search", "Paid Ads", "Social", "Email", "Direct"] as const;
  const weights = sources.map((name) => {
    const base =
      name === "Organic Search"
        ? 0.32
        : name === "Paid Ads"
          ? 0.22
          : name === "Email"
            ? 0.18
            : name === "Direct"
              ? 0.16
              : 0.12;
    const categoryBoost = filters.category === "enterprise" && name === "Paid Ads" ? 1.15 : 1;
    const regionBoost = filters.region === "na" && name === "Direct" ? 1.1 : 1;
    return base * categoryBoost * regionBoost * (0.85 + rng() * 0.4);
  });
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const points = sources.map((name, i) => ({
    name,
    value: Math.round((weights[i] / total) * 100),
  }));
  // Fix rounding drift.
  const sum = points.reduce((a, b) => a + b.value, 0);
  const diff = 100 - sum;
  if (diff !== 0) points[0] = { ...points[0], value: clamp(points[0].value + diff, 0, 100) };
  return points;
}

function buildUsersTable(
  rng: () => number,
  filters: GlobalAnalyticsFilters,
  revenueSeries: RevenuePoint[],
): UserRow[] {
  const lastRevenue = revenueSeries[revenueSeries.length - 1]?.revenue ?? 80000;

  const baseRows = 140 + Math.floor(rng() * 50);
  const scale = (filters.category === "enterprise" ? 1.15 : 1) * (filters.region === "latam" ? 0.85 : 1);
  const rowsCount = Math.max(60, Math.min(220, Math.round(baseRows * scale)));

  const firstNames = ["Ava", "Noah", "Mia", "Ethan", "Sophia", "Liam", "Olivia", "James", "Amara", "Kai", "Emma", "Mateo"];
  const lastNames = ["Johnson", "Patel", "Kim", "Wang", "Garcia", "Brown", "Miller", "Davis", "Wilson", "Taylor", "Anderson", "Thomas"];

  const rows: UserRow[] = [];
  for (let i = 0; i < rowsCount; i++) {
    const user = `${firstNames[Math.floor(rng() * firstNames.length)]} ${lastNames[Math.floor(rng() * lastNames.length)]}`;
    const country = pickCountry(rng);
    const email = pickEmail(user, rng);
    const score = rng();
    const status = statusFromScore(score);
    const segmentMultiplier = filters.category === "all" ? 1 : categoryMultiplier(filters.category);
    const countryMultiplier = filters.region === "global" ? 1 : 0.95 + rng() * 0.15;

    const revenueBase = lastRevenue * (0.0009 + rng() * 0.003) * segmentMultiplier * countryMultiplier;
    const statusFactor = status === "Active" ? 1 : status === "Trial" ? 0.55 : 0.25;
    const revenue = Math.max(200, Math.round(revenueBase * statusFactor));

    rows.push({
      id: `usr_${seedString(rng)}_${i}`,
      user,
      email,
      country,
      revenue,
      status,
    });
  }

  // Sort by revenue desc to feel realistic.
  rows.sort((a, b) => b.revenue - a.revenue);
  return rows;
}

function seedString(rng: () => number) {
  const n = Math.floor(rng() * 1e9);
  return n.toString(16);
}

export function generateSectionData(
  filters: GlobalAnalyticsFilters,
  section: AnalyticsSection,
  liveSeed: number,
): AnalyticsSectionData {
  const seed = hashFilters(filters, liveSeed) ^ (section.charCodeAt(0) << 16);
  const rng = mulberry32(seed);

  const dates = buildDates(filters.dateRange);
  const baseScale = regionMultiplier(filters.region) * categoryMultiplier(filters.category);

  if (section === "revenue") {
    const base = 68000 * baseScale;
    const growth = 0.008 + rng() * 0.02;
    const series: RevenuePoint[] = dates.map((date, i) => {
      const noise = (rng() - 0.5) * 0.08;
      const wave = Math.sin(i / (8 + rng() * 5)) * 0.05;
      const revenue = Math.round(base * (1 + growth * i) * (1 + noise + wave));
      return { date, revenue: Math.max(9000, revenue) };
    });

    const breakdown = buildRevenueBreakdown(rng, filters, series);

    return {
      kind: "revenue",
      series: { primary: series },
      breakdown,
      kpis: {
        primaryMetric: "Net Revenue",
        primaryMetricDeltaPct: (rng() - 0.4) * 14,
        secondaryMetric: "ARPA",
        secondaryMetricDeltaPct: (rng() - 0.5) * 10,
      },
      // Secondary chart could be built via `secondary` if needed by the page.
      // Kept optional for now.
    } as AnalyticsSectionData;
  }

  if (section === "users") {
    const base = 3600 * baseScale;
    const growth = 0.01 + rng() * 0.02;
    const series: UserGrowthPoint[] = dates.map((date, i) => {
      const noise = (rng() - 0.5) * 0.06;
      const wave = Math.sin(i / (9 + rng() * 6)) * 0.04;
      const users = Math.round(base * (1 + growth * i) * (1 + noise + wave));
      return { date, users: Math.max(500, users) };
    });

    const breakdown = buildUserBreakdown(rng, filters);

    return {
      kind: "users",
      series: { primary: series },
      breakdown,
      kpis: {
        primaryMetric: "New Users",
        primaryMetricDeltaPct: (rng() - 0.45) * 16,
        secondaryMetric: "Conversion Rate",
        secondaryMetricDeltaPct: (rng() - 0.5) * 11,
      },
    } as AnalyticsSectionData;
  }

  // traffic
  const primary: TrafficSourcePoint[] = buildTrafficSources(rng, filters);
  const breakdown = { rows: primary.map((p) => ({ segment: p.name, value: p.value })), topInsight: { title: "Traffic mix", body: "Source composition is shifting as campaigns optimize." }, comparison: buildComparisonLabels(rng, "Traffic") };
  return {
    kind: "traffic",
    series: { primary: dates.map((date) => ({ date, revenue: 0 })) as unknown as RevenuePoint[] }, // placeholder (traffic uses pie)
    breakdown,
    kpis: {
      primaryMetric: "Sessions",
      primaryMetricDeltaPct: (rng() - 0.5) * 18,
      secondaryMetric: "Bounce Rate",
      secondaryMetricDeltaPct: (rng() - 0.5) * 12,
    },
  } as unknown as AnalyticsSectionData;
}

function buildRevenueBreakdown(
  rng: () => number,
  filters: GlobalAnalyticsFilters,
  series: RevenuePoint[],
): AnalyticsSectionBreakdown {
  const segments = ["SaaS", "Enterprise", "Mobile", "API", "Professional Services"];
  const start = segments.map((s) => ({ segment: s, value: 0 }));
  const total = series[series.length - 1]?.revenue ?? 100000;

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i]!;
    const base =
      seg === "Enterprise" ? 0.28 : seg === "SaaS" ? 0.26 : seg === "API" ? 0.18 : seg === "Mobile" ? 0.14 : 0.12;
    const regionBoost = filters.region === "emea" && seg === "Enterprise" ? 1.1 : 1;
    const catBoost = filters.category !== "all" ? (filters.category === "enterprise" && seg === "Enterprise" ? 1.2 : 1) : 1;
    const v = base * (0.85 + rng() * 0.3) * regionBoost * catBoost * total;
    start[i] = { segment: seg, value: Math.round(v) };
  }

  const rows = start.sort((a, b) => b.value - a.value).map((r) => r);
  const comparison = buildComparisonLabels(rng, "Revenue");

  const topRow = rows[0];
  return {
    rows,
    topInsight: {
      title: `${topRow.segment} leads revenue`,
      body:
        "Revenue is outpacing prior periods as spend concentrates in higher-retention segments.",
    },
    comparison,
  };
}

function buildUserBreakdown(rng: () => number, filters: GlobalAnalyticsFilters): AnalyticsSectionBreakdown {
  const active = clamp(52 + (rng() - 0.5) * 10 + (filters.region === "na" ? 2 : 0), 35, 75);
  const trial = clamp(30 + (rng() - 0.5) * 10 + (filters.category === "saas" ? 3 : 0), 15, 55);
  const churned = Math.max(0, 100 - active - trial);
  const rows = [
    { segment: "Active", value: Math.round(active) },
    { segment: "Trial", value: Math.round(trial) },
    { segment: "Churned", value: Math.round(churned) },
  ];

  return {
    rows,
    topInsight: {
      title: "User health snapshot",
      body:
        "Active users remain resilient while trials convert steadily. Churn shows modest variation with seasonality.",
    },
    comparison: buildComparisonLabels(rng, "Users"),
  };
}

function buildComparisonLabels(rng: () => number, label: string) {
  const a = (rng() - 0.5) * 14;
  const b = (rng() - 0.5) * 12;
  const c = (rng() - 0.5) * 10;
  return [
    { label: `${label} vs prior week`, value: `${a >= 0 ? "+" : ""}${a.toFixed(1)}%` },
    { label: `${label} vs prior month`, value: `${b >= 0 ? "+" : ""}${b.toFixed(1)}%` },
    { label: `${label} trend`, value: `${c >= 0 ? "+" : ""}${c.toFixed(1)}%` },
  ];
}

