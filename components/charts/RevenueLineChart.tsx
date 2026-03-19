"use client";

import * as React from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { RevenuePoint } from "@/types/analytics";

function formatMoneyShort(v: number) {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1000) return `${(v / 1000).toFixed(1)}K`;
  return `${v}`;
}

export const RevenueLineChart = React.memo(function RevenueLineChart({
  data,
  ariaLabel,
}: {
  data: RevenuePoint[];
  ariaLabel?: string;
}) {
  const formatter = React.useCallback((value: unknown) => {
    if (typeof value === "number") return formatMoneyShort(value);
    return String(value ?? "");
  }, []);

  return (
    <div aria-label={ariaLabel ?? "Revenue chart"} className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} minTickGap={24} />
          <YAxis tickFormatter={formatter} width={70} />
          <Tooltip
            formatter={formatter as never}
            labelFormatter={(label) => `Date: ${label}`}
            contentStyle={{
              background: "rgba(0,0,0,0.75)",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.15)",
            }}
          />
          <Line
            type="monotone"
            dataKey="revenue"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});

