"use client";

import * as React from "react";
import { toast } from "sonner";

import type { AnalyticsSection, RevenuePoint, UserGrowthPoint } from "@/types/analytics";
import { FilterPanel } from "@/features/filters/FilterPanel";
import { useAnalyticsSection } from "@/hooks/useAnalyticsQueries";

import { ErrorBoundary } from "@/components/feedback/ErrorBoundary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { ChartCard } from "@/components/charts/ChartCard";
import { RevenueLineChart } from "@/components/charts/RevenueLineChart";
import { UserGrowthBarChart } from "@/components/charts/UserGrowthBarChart";
import { TrafficSourcesPieChart } from "@/components/charts/TrafficSourcesPieChart";
import { BreakdownBarChart } from "@/components/charts/BreakdownBarChart";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { downloadTextFile } from "@/lib/csv";

function sectionTitle(section: AnalyticsSection) {
  if (section === "revenue") return "Revenue Analytics";
  if (section === "users") return "User Analytics";
  return "Traffic Analytics";
}

export function AnalyticsSectionView({ section }: { section: AnalyticsSection }) {
  const [live, setLive] = React.useState(true);
  const [exportOpen, setExportOpen] = React.useState(false);

  const { data, isPending, isError, error } = useAnalyticsSection(section, live);

  const [breakdownRows, comparison, topInsight] = React.useMemo(() => {
    const b = data?.breakdown;
    return [b?.rows ?? [], b?.comparison ?? [], b?.topInsight ?? null] as const;
  }, [data?.breakdown]);

  const pieData = React.useMemo(() => {
    if (section !== "traffic") return [];
    return breakdownRows.map((r) => ({ name: r.segment, value: r.value }));
  }, [breakdownRows, section]);

  const exportPayload = React.useMemo(() => {
    const rows = breakdownRows;
    const q = rows
      .map((r) => `${r.segment},${r.value}`)
      .join("\n");
    const header = "segment,value\n";
    return header + q;
  }, [breakdownRows]);

  return (
    <ErrorBoundary>
      <div className="space-y-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">{sectionTitle(section)}</h1>
            <div className="text-sm text-muted-foreground">
              Detailed insights, drill-down breakdowns, and live updates based on your global filters.
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Live</span>
              <Switch checked={live} onCheckedChange={setLive} aria-label="Toggle live updates" />
            </div>
            <Button variant="outline" onClick={() => setExportOpen(true)}>
              Export CSV
            </Button>
          </div>
        </div>

        <Dialog open={exportOpen} onOpenChange={setExportOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Export breakdown</DialogTitle>
              <DialogDescription>Exports the drill-down segments currently shown on this page.</DialogDescription>
            </DialogHeader>
            <div className="text-sm text-muted-foreground">
              Rows to export: <span className="font-medium text-foreground">{breakdownRows.length}</span>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setExportOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  try {
                    downloadTextFile(`analytics-${section}-breakdown-${Date.now()}.csv`, exportPayload, "text/csv");
                    toast.success("CSV exported");
                    setExportOpen(false);
                  } catch {
                    toast.error("Export failed");
                  }
                }}
              >
                Export
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <FilterPanel />
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <ChartCard title="Primary trend" subtitle="Updated with live simulation">
                {isPending ? (
                  <div className="h-64">
                    <Skeleton className="h-64 w-full rounded-lg" />
                  </div>
                ) : section === "revenue" ? (
                  <RevenueLineChart data={(data?.series.primary as RevenuePoint[]) ?? []} />
                ) : section === "users" ? (
                  <UserGrowthBarChart data={(data?.series.primary as UserGrowthPoint[]) ?? []} />
                ) : (
                  <TrafficSourcesPieChart data={pieData} />
                )}
              </ChartCard>

              <ChartCard title="Breakdown" subtitle="Segment composition">
                {isPending ? (
                  <div className="h-64">
                    <Skeleton className="h-64 w-full rounded-lg" />
                  </div>
                ) : breakdownRows.length ? (
                  section === "traffic" ? (
                    <TrafficSourcesPieChart data={pieData} />
                  ) : (
                    <BreakdownBarChart data={breakdownRows} />
                  )
                ) : (
                  <div className="p-8 text-sm text-muted-foreground">No breakdown available for the selected filters.</div>
                )}
              </ChartCard>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Card className="border-border/60 bg-card/60 backdrop-blur-sm shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base">Insights</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {isPending ? (
                    <div className="space-y-2">
                      <Skeleton className="h-5 w-56" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-4/5" />
                    </div>
                  ) : topInsight ? (
                    <>
                      <div className="text-sm font-semibold">{topInsight.title}</div>
                      <div className="text-sm text-muted-foreground leading-relaxed">{topInsight.body}</div>
                    </>
                  ) : (
                    <div className="text-sm text-muted-foreground">No insights available.</div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-border/60 bg-card/60 backdrop-blur-sm shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base">Comparison Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  {isPending ? (
                    <div className="space-y-2">
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-5/6" />
                      <Skeleton className="h-3 w-4/6" />
                    </div>
                  ) : comparison.length ? (
                    <div className="space-y-3">
                      {comparison.map((c) => (
                        <div key={c.label} className="flex items-center justify-between gap-4">
                          <div className="text-sm text-muted-foreground">{c.label}</div>
                          <div className="text-sm font-medium">{c.value}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground">No comparison metrics.</div>
                  )}
                </CardContent>
              </Card>
            </div>

            {isError ? (
              <div className="text-sm text-destructive">
                Failed to load analytics: {(error as Error).message}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}

