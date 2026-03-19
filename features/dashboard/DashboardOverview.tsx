"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAnalyticsFilters } from "@/features/filters/analyticsFiltersStore";
import { FilterPanel } from "@/features/filters/FilterPanel";
import { useDashboardAnalytics } from "@/hooks/useAnalyticsQueries";

import { ChartCard } from "@/components/charts/ChartCard";
import { RevenueLineChart } from "@/components/charts/RevenueLineChart";
import { TrafficSourcesPieChart } from "@/components/charts/TrafficSourcesPieChart";
import { UserGrowthBarChart } from "@/components/charts/UserGrowthBarChart";
import { KpiCard, kpiFromApi } from "@/components/dashboard/KpiCard";
import { UsersAnalyticsTable } from "@/components/data/UsersAnalyticsTable";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";

import { ErrorBoundary } from "@/components/feedback/ErrorBoundary";
import { usersToCsv, downloadTextFile } from "@/lib/csv";

export function DashboardOverview() {
  const router = useRouter();
  const { search } = useAnalyticsFilters();
  const [live, setLive] = React.useState(true);
  const [exportOpen, setExportOpen] = React.useState(false);

  const { data, isPending, isError, error, dataUpdatedAt } = useDashboardAnalytics(live);

  const refreshText = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : "";

  const exportRows = React.useMemo(() => {
    const rows = data?.usersTable ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.user, r.email, r.country, r.status, String(r.revenue)].some((v) =>
        v.toLowerCase().includes(q),
      ),
    );
  }, [data?.usersTable, search]);

  return (
    <ErrorBoundary>
      <div className="space-y-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Dashboard Overview</h1>
            <div className="text-sm text-muted-foreground">
              SaaS performance metrics with real-time simulation. {refreshText ? `Last update: ${refreshText}` : null}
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
              <DialogTitle>Export filtered users</DialogTitle>
              <DialogDescription>
                Generates a CSV using the current table filters (search + global filters).
              </DialogDescription>
            </DialogHeader>
            <div className="text-sm text-muted-foreground">
              Rows to export: <span className="font-medium text-foreground">{exportRows.length}</span>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setExportOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  try {
                    const csv = usersToCsv(exportRows);
                    downloadTextFile(`analytics-users-${Date.now()}.csv`, csv, "text/csv");
                    toast.success("CSV export started");
                    setExportOpen(false);
                  } catch {
                    toast.error("Export failed. Please try again.");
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
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                "revenue",
                "users",
                "conversion",
                "sessions",
              ].map((kpiIcon) => {
                const cards = data ? kpiFromApi(data.kpis) : undefined;
                const card = cards?.find((c) => c.icon === kpiIcon);
                const loading = isPending;
                return <KpiCard key={kpiIcon} data={card} loading={loading} />;
              })}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <ChartCard
                title="Revenue over time"
                subtitle="Click for drill-down"
                onClick={() => router.push("/analytics/revenue")}
              >
                {data ? (
                  <RevenueLineChart data={data.revenueSeries} ariaLabel="Revenue line chart" />
                ) : (
                  <div className="h-64">
                    <Skeleton className="h-64 w-full rounded-lg" />
                  </div>
                )}
              </ChartCard>

              <ChartCard
                title="User growth"
                subtitle="Click for drill-down"
                onClick={() => router.push("/analytics/users")}
              >
                {data ? (
                  <UserGrowthBarChart data={data.userGrowthSeries} />
                ) : (
                  <div className="h-64">
                    <Skeleton className="h-64 w-full rounded-lg" />
                  </div>
                )}
              </ChartCard>

              <div className="md:col-span-2">
                <ChartCard
                  title="Traffic sources"
                  subtitle="Click for drill-down"
                  onClick={() => router.push("/analytics/traffic")}
                >
                  {data ? (
                    <TrafficSourcesPieChart data={data.trafficSources} />
                  ) : (
                    <div className="h-64">
                      <Skeleton className="h-64 w-full rounded-lg" />
                    </div>
                  )}
                </ChartCard>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight">Users Table</h2>
            <div className="text-xs text-muted-foreground">Sorting, filtering, pagination, column visibility.</div>
          </div>
          <UsersAnalyticsTable data={data?.usersTable} loading={isPending} />
          {isError ? (
            <div className="text-sm text-destructive">
              Failed to load analytics: {(error as Error).message}
            </div>
          ) : null}
        </div>
      </div>
    </ErrorBoundary>
  );
}

