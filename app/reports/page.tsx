import { BarChart3, FileSpreadsheet, RotateCcw } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { getMockReportsData } from "@/data/mockReports";
import { ReportsTable } from "@/components/reports/ReportsTable";

export default function ReportsPage() {
  const reports = getMockReportsData();

  const kpis = {
    total: reports.length,
    scheduled: reports.filter((r) => r.status === "Scheduled").length,
    last24h: reports.filter((r) => r.lastRun >= "2026-03-18").length,
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary/20 to-transparent border border-border/60 flex items-center justify-center">
              <BarChart3 className="h-4 w-4 text-primary" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
          </div>
          <div className="text-sm text-muted-foreground">
            Schedule exports, monitor status, and keep stakeholders synced with
            automated report delivery.
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline">
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Create report
          </Button>
          <Button variant="ghost">
            <RotateCcw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-border/60 bg-card/60 backdrop-blur-sm shadow-sm">
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Total reports</div>
            <div className="mt-1 text-2xl font-semibold">{kpis.total}</div>
            <div className="mt-2">
              <Badge variant="secondary">{reports.length > 10 ? "Active" : "New"}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/60 backdrop-blur-sm shadow-sm">
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Scheduled</div>
            <div className="mt-1 text-2xl font-semibold">{kpis.scheduled}</div>
            <div className="mt-2 text-sm text-muted-foreground">
              Runs automatically based on frequency.
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/60 backdrop-blur-sm shadow-sm">
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Exports (last 24h)</div>
            <div className="mt-1 text-2xl font-semibold">{kpis.last24h}</div>
            <div className="mt-2 text-sm text-muted-foreground">
              Delivery status tracked per report.
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/60 bg-card/60 backdrop-blur-sm shadow-sm">
        <CardContent className="p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-lg font-semibold">Scheduled report queue</div>
              <div className="text-sm text-muted-foreground">
                Sorting, filtering (search), pagination, and column visibility are enabled.
              </div>
            </div>
          </div>

          <div className="mt-4">
            <ReportsTable data={reports} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

