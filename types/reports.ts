export type ReportStatus = "Scheduled" | "Running" | "Failed" | "Ready";
export type ReportFrequency = "Daily" | "Weekly" | "Monthly";

export interface ReportRow {
  id: string;
  name: string;
  recipients: string;
  frequency: ReportFrequency;
  lastRun: string; // YYYY-MM-DD
  status: ReportStatus;
}

