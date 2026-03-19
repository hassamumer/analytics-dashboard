"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";

import type { UserRow } from "@/types/analytics";
import { useAnalyticsFilters } from "@/features/filters/analyticsFiltersStore";

import { DataTable } from "@/components/data/DataTable";
import { Badge } from "@/components/ui/badge";

function formatMoney(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

const columns: Array<ColumnDef<UserRow>> = [
  {
    accessorKey: "user",
    id: "User",
    header: "User",
    enableSorting: true,
    filterFn: (row, columnId, filterValue) => {
      const v = String(row.getValue(columnId) ?? "");
      const f = String(filterValue ?? "").toLowerCase();
      return v.toLowerCase().includes(f);
    },
    cell: ({ getValue }) => {
      const v = getValue<string>();
      return <div className="font-medium">{v}</div>;
    },
  },
  {
    accessorKey: "email",
    id: "Email",
    header: "Email",
    enableSorting: false,
    filterFn: (row, columnId, filterValue) => {
      const v = String(row.getValue(columnId) ?? "");
      const f = String(filterValue ?? "").toLowerCase();
      return v.toLowerCase().includes(f);
    },
    cell: ({ getValue }) => <div className="text-muted-foreground text-sm">{getValue<string>()}</div>,
  },
  {
    accessorKey: "country",
    id: "Country",
    header: "Country",
    enableSorting: true,
    filterFn: (row, columnId, filterValue) => {
      const v = String(row.getValue(columnId) ?? "");
      const f = String(filterValue ?? "").toLowerCase();
      return v.toLowerCase().includes(f);
    },
    cell: ({ getValue }) => <div>{getValue<string>()}</div>,
  },
  {
    accessorKey: "revenue",
    id: "Revenue",
    header: "Revenue",
    enableSorting: true,
    filterFn: (row, columnId, filterValue) => {
      const v = String(row.getValue(columnId) ?? "");
      const f = String(filterValue ?? "").toLowerCase();
      return v.toLowerCase().includes(f);
    },
    cell: ({ getValue }) => {
      const v = getValue<number>();
      return <div className="font-medium">{formatMoney(v)}</div>;
    },
  },
  {
    accessorKey: "status",
    id: "Status",
    header: "Status",
    enableSorting: true,
    filterFn: (row, columnId, filterValue) => {
      const v = String(row.getValue(columnId) ?? "");
      const f = String(filterValue ?? "").toLowerCase();
      return v.toLowerCase().includes(f);
    },
    cell: ({ getValue }) => {
      const v = getValue<UserRow["status"]>();
      const variant =
        v === "Active" ? "default" : v === "Trial" ? "secondary" : "destructive";
      return <Badge variant={variant as never}>{v}</Badge>;
    },
  },
];

export function UsersAnalyticsTable({
  data,
  loading,
}: {
  data?: UserRow[];
  loading?: boolean;
}) {
  const { search } = useAnalyticsFilters();

  if (loading) {
    return (
      <div className="rounded-lg border border-border/60 p-4">
        <div className="h-4 w-52 animate-pulse rounded bg-muted mb-3" />
        <div className="h-4 w-full animate-pulse rounded bg-muted mb-2" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted mb-2" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-muted mb-2" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
      </div>
    );
  }

  return (
    <DataTable<UserRow>
      columns={columns}
      data={data ?? []}
      search={search}
      filterColumnIds={["User", "Email", "Country", "Revenue", "Status"]}
      pageSize={10}
      enableColumnVisibility
    />
  );
}

