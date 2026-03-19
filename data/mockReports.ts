import type { ReportRow, ReportFrequency, ReportStatus } from "@/types/reports";

const STATUSES: ReportStatus[] = ["Ready", "Scheduled", "Running", "Failed"];
const FREQUENCIES: ReportFrequency[] = ["Daily", "Weekly", "Monthly"];

function pad2(n: number) {
  return n < 10 ? `0${n}` : String(n);
}

function isoDaysAgo(daysAgo: number) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function pick<T>(arr: readonly T[], seed: number) {
  const idx = seed % arr.length;
  return arr[idx] ?? arr[0]!;
}

export function getMockReportsData(): ReportRow[] {
  const rows: ReportRow[] = [];
  const names = [
    "Executive KPI Summary",
    "Revenue Forecast Snapshot",
    "Activation Funnel Report",
    "Top Customers & Cohorts",
    "Traffic Sources Mix",
    "Churn Risk Alerts",
    "Usage by Region",
  ];

  for (let i = 0; i < 18; i++) {
    const seed = 101 + i * 17;
    const name = names[i % names.length]!;
    const recipients = i % 3 === 0 ? "ops@company.com; finance@company.com" : "growth@company.com";
    const frequency = pick(FREQUENCIES, seed);
    const status = pick(STATUSES, seed + 3);
    const lastRun = isoDaysAgo((i * 3) % 21);
    rows.push({
      id: `rpt_${i}_${seed}`,
      name,
      recipients,
      frequency,
      lastRun,
      status,
    });
  }

  // Most recently run first.
  rows.sort((a, b) => (a.lastRun < b.lastRun ? 1 : -1));
  return rows;
}

