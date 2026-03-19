"use client";

import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type ColumnDef,
  useReactTable,
} from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function DataTable<TData extends object>({
  columns,
  data,
  search,
  filterColumnIds,
  pageSize = 10,
  enableColumnVisibility = true,
  className,
}: {
  columns: Array<ColumnDef<TData, unknown>>;
  data: TData[];
  search?: string;
  filterColumnIds?: string[];
  pageSize?: number;
  enableColumnVisibility?: boolean;
  className?: string;
}) {
  const [sorting, setSorting] = React.useState<
    Array<{ id: string; desc: boolean }>
  >([]);
  const [columnVisibility, setColumnVisibility] = React.useState<
    Record<string, boolean>
  >({});
  const [columnFilters, setColumnFilters] = React.useState<
    Array<{ id: string; value: unknown }>
  >([]);
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize,
  });

  const [globalFilter, setGlobalFilter] = React.useState(search ?? "");

  React.useEffect(() => {
    if (search === undefined) return;
    setGlobalFilter(search);
  }, [search]);

  React.useEffect(() => {
    if (!filterColumnIds?.length) return;
    const nextFilters = filterColumnIds.map((id) => ({ id, value: globalFilter }));
    setColumnFilters(nextFilters);
  }, [filterColumnIds, globalFilter]);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      columnFilters,
      pagination,
    },
    onSortingChange: setSorting as never,
    onColumnVisibilityChange: setColumnVisibility as never,
    onColumnFiltersChange: setColumnFilters as never,
    onPaginationChange: setPagination as never,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const allColumns = table.getAllLeafColumns();
  const visibleColumns = allColumns.filter((c) => c.getIsVisible());

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2">
          {search === undefined ? (
            <Input
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder="Search table..."
              aria-label="Search table"
            />
          ) : (
            <Input value={globalFilter} onChange={(e) => setGlobalFilter(e.target.value)} aria-label="Search table" />
          )}
          <div className="hidden text-xs text-muted-foreground sm:block">
            {visibleColumns.length} columns
          </div>
        </div>

        {enableColumnVisibility ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">Columns</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {allColumns.map((column) => {
                const isVisible = column.getIsVisible();
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={isVisible}
                    onCheckedChange={(value) => {
                      setColumnVisibility((prev) => ({
                        ...prev,
                        [column.id]: Boolean(value),
                      }));
                    }}
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>

      <CardContent className="p-0">
        <div className="rounded-lg border border-border/60 overflow-hidden">
          <div className="max-h-[520px] overflow-auto" role="region" aria-label="Analytics table">
            <table className="w-full border-collapse">
              <thead className="bg-muted/40">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        className="text-left text-xs font-medium text-muted-foreground px-3 py-2 border-b border-border/50 select-none"
                      >
                        {header.isPlaceholder ? null : (
                          <div
                            className={cn(
                              header.column.getCanSort() ? "cursor-pointer select-none flex items-center gap-1" : "",
                            )}
                            onClick={header.column.getToggleSortingHandler() as never}
                            role={header.column.getCanSort() ? "button" : undefined}
                            tabIndex={header.column.getCanSort() ? 0 : undefined}
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                            {header.column.getIsSorted() === "asc" ? (
                              <span aria-hidden="true">↑</span>
                            ) : header.column.getIsSorted() === "desc" ? (
                              <span aria-hidden="true">↓</span>
                            ) : null}
                          </div>
                        )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/25">
                      {row.getVisibleCells().map((cell) => (
                        <td
                          key={cell.id}
                          className="px-3 py-2 text-sm border-b border-border/50"
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={table.getAllColumns().length}
                      className="px-3 py-8 text-center text-sm text-muted-foreground"
                    >
                      No results match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-muted-foreground">
          Page{" "}
          <span className="font-medium text-foreground">
            {table.getState().pagination.pageIndex + 1}
          </span>{" "}
          of{" "}
          <span className="font-medium text-foreground">
            {table.getPageCount()}
          </span>
          {" · "}
          {table.getFilteredRowModel().rows.length} matching rows
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}

