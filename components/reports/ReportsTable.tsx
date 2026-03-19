"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";

import type { ReportRow, ReportStatus } from "@/types/reports";
import { DataTable } from "@/components/data/DataTable";
import { Badge } from "@/components/ui/badge";

const includesFilter = (
  row: { getValue: (columnId: string) => unknown },
  columnId: string,
  filterValue: unknown,
) => {
  const v = String(row.getValue(columnId) ?? "").toLowerCase();
  const f = String(filterValue ?? "").toLowerCase();
  return v.includes(f);
};

function statusBadgeVariant(status: ReportStatus): React.ComponentProps<typeof Badge>["variant"] {
  if (status === "Running") return "secondary";
  if (status === "Failed") return "destructive";
  if (status === "Scheduled") return "outline";
  return "default";
}

const columns: Array<ColumnDef<ReportRow>> = [
  {
    accessorKey: "name",
    id: "Report",
    header: "Report",
    enableSorting: true,
    filterFn: includesFilter,
    cell: ({ getValue }) => {
      const v = getValue<string>();
      return <div className="font-medium">{v}</div>;
    },
  },
  {
    accessorKey: "recipients",
    id: "Recipients",
    header: "Recipients",
    enableSorting: false,
    filterFn: includesFilter,
    cell: ({ getValue }) => (
      <div className="text-sm text-muted-foreground">{getValue<string>()}</div>
    ),
  },
  {
    accessorKey: "frequency",
    id: "Frequency",
    header: "Frequency",
    enableSorting: true,
    filterFn: includesFilter,
    cell: ({ getValue }) => <div>{getValue<string>()}</div>,
  },
  {
    accessorKey: "lastRun",
    id: "Last Run",
    header: "Last Run",
    enableSorting: true,
    filterFn: includesFilter,
    cell: ({ getValue }) => <div>{getValue<string>()}</div>,
  },
  {
    accessorKey: "status",
    id: "Status",
    header: "Status",
    enableSorting: true,
    filterFn: includesFilter,
    cell: ({ getValue }) => {
      const v = getValue<ReportStatus>();
      return <Badge variant={statusBadgeVariant(v)}>{v}</Badge>;
    },
  },
];

export function ReportsTable({
  data,
  loading,
}: {
  data?: ReportRow[];
  loading?: boolean;
}) {
  if (loading) {
    return (
      <div className="rounded-lg border border-border/60 p-4 bg-card/60 backdrop-blur-sm">
        <div className="h-4 w-60 animate-pulse rounded bg-muted mb-3" />
        <div className="h-4 w-full animate-pulse rounded bg-muted mb-2" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-muted mb-2" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-muted mb-2" />
      </div>
    );
  }

  return (
    <DataTable<ReportRow>
      columns={columns}
      data={data ?? []}
      filterColumnIds={["Report", "Recipients", "Frequency", "Last Run", "Status"]}
      pageSize={8}
      enableColumnVisibility
    />
  );
}

