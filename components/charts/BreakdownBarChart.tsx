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

export function BreakdownBarChart({
  title,
  data,
}: {
  title?: string;
  data: Array<{ segment: string; value: number }>;
}) {
  return (
    <div aria-label={title ?? "Breakdown chart"} className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
          <XAxis dataKey="segment" tick={{ fontSize: 12 }} minTickGap={10} />
          <YAxis width={70} />
          <Tooltip
            formatter={(v: unknown) =>
              typeof v === "number" ? `${v.toFixed(0)}` : String(v)
            }
            labelFormatter={(label) => `Segment: ${label}`}
            contentStyle={{
              background: "rgba(0,0,0,0.75)",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.15)",
            }}
          />
          <Bar dataKey="value" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

