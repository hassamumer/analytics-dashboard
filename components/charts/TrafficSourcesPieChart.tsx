"use client";

import * as React from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import type { TrafficSourcePoint } from "@/types/analytics";

const COLORS = ["#7c3aed", "#06b6d4", "#22c55e", "#f97316", "#3b82f6"] as const;

export const TrafficSourcesPieChart = React.memo(function TrafficSourcesPieChart({
  data,
}: {
  data: TrafficSourcePoint[];
}) {
  const tooltipFormatter = React.useCallback((value: unknown) => {
    if (typeof value !== "number") return value;
    return `${value}%`;
  }, []);

  return (
    <div aria-label="Traffic sources chart" className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={54}
            outerRadius={90}
            paddingAngle={4}
            stroke="rgba(255,255,255,0.12)"
          >
            {data.map((entry, idx) => (
              <Cell
                key={`cell-${entry.name}`}
                fill={COLORS[idx % COLORS.length]}
                style={{ outline: "none" }}
              />
            ))}
          </Pie>
          <Tooltip
            formatter={tooltipFormatter as never}
            contentStyle={{
              background: "rgba(0,0,0,0.75)",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.15)",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
});

