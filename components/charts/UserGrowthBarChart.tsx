"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { UserGrowthPoint } from "@/types/analytics";

function formatNumberShort(v: number) {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1000) return `${(v / 1000).toFixed(1)}K`;
  return `${v}`;
}

export const UserGrowthBarChart = React.memo(function UserGrowthBarChart({
  data,
}: {
  data: UserGrowthPoint[];
}) {
  const formatter = React.useCallback((value: unknown) => {
    if (typeof value === "number") return formatNumberShort(value);
    return String(value ?? "");
  }, []);

  return (
    <div aria-label="User growth chart" className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} minTickGap={24} />
          <YAxis tickFormatter={(v) => formatNumberShort(v as number)} width={70} />
          <Tooltip
            formatter={formatter as never}
            labelFormatter={(label) => `Date: ${label}`}
            contentStyle={{
              background: "rgba(0,0,0,0.75)",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.15)",
            }}
          />
          <Bar dataKey="users" fill="hsl(var(--secondary))" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
});

