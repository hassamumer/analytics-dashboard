"use client";

import * as React from "react";
import { ArrowDownRight, ArrowUpRight, DollarSign, Percent, Users, Activity } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import type { KpiCardData } from "@/types/analytics";

function formatNumber(n: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

const ICONS: Record<KpiCardData["icon"], React.ReactNode> = {
  revenue: <DollarSign className="h-4 w-4" />,
  users: <Users className="h-4 w-4" />,
  conversion: <Percent className="h-4 w-4" />,
  sessions: <Activity className="h-4 w-4" />,
};

export function KpiCard({ data, loading }: { data?: KpiCardData; loading?: boolean }) {
  return (
    <Card className="border-border/60 bg-card/60 backdrop-blur-sm shadow-sm">
      <CardContent className="p-4">
        {loading ? (
          <div className="space-y-2">
            <div className="h-4 w-28 animate-pulse rounded bg-muted" />
            <div className="h-6 w-32 animate-pulse rounded bg-muted" />
            <div className="h-3 w-20 animate-pulse rounded bg-muted" />
          </div>
        ) : data ? (
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-accent/60">
                  {ICONS[data.icon]}
                </span>
                <span>{data.label}</span>
              </div>
              <div className="text-2xl font-semibold tracking-tight">{data.value}</div>
              {data.delta ? (
                <div className="flex items-center gap-1 text-xs">
                  {data.delta.value >= 0 ? (
                    <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <ArrowDownRight className="h-3.5 w-3.5 text-rose-500" />
                  )}
                  <span className={cn(data.delta.value >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>
                    {data.delta.value >= 0 ? "+" : ""}
                    {data.delta.value.toFixed(1)}%
                  </span>
                  <span className="text-muted-foreground">{data.delta.label}</span>
                </div>
              ) : null}
            </div>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/20 to-transparent" />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function kpiFromApi(api: {
  revenue: number;
  users: number;
  conversionRate: number;
  activeSessions: number;
  revenueDeltaPct: number;
  usersDeltaPct: number;
  conversionDeltaPct: number;
  sessionsDeltaPct: number;
}) {
  const cards: KpiCardData[] = [
    {
      label: "Revenue",
      value: formatCurrency(api.revenue),
      delta: { value: api.revenueDeltaPct, label: "vs prev." },
      icon: "revenue",
    },
    {
      label: "Users",
      value: formatNumber(api.users),
      delta: { value: api.usersDeltaPct, label: "vs prev." },
      icon: "users",
    },
    {
      label: "Conversion Rate",
      value: `${(api.conversionRate * 100).toFixed(2)}%`,
      delta: { value: api.conversionDeltaPct, label: "vs prev." },
      icon: "conversion",
    },
    {
      label: "Active Sessions",
      value: formatNumber(api.activeSessions),
      delta: { value: api.sessionsDeltaPct, label: "vs prev." },
      icon: "sessions",
    },
  ];
  return cards;
}

