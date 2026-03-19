"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import type { Category, DateRangePreset, Region } from "@/types/analytics";
import { useAnalyticsFilters } from "./analyticsFiltersStore";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

const schema = z
  .object({
    preset: z.enum(["last_7_days", "last_30_days", "custom"]),
    startDate: z.string().min(1),
    endDate: z.string().min(1),
    region: z.enum(["global", "na", "emea", "apac", "latam"]),
    category: z.enum(["all", "saas", "mobile", "enterprise", "api"]),
  })
  .refine(
    (v) => {
      if (v.preset !== "custom") return true;
      return v.startDate <= v.endDate;
    },
    {
      message: "Start date must be before end date.",
      path: ["endDate"],
    },
  );

type FormValues = z.infer<typeof schema>;

const REGIONS: Array<{ value: Region; label: string }> = [
  { value: "global", label: "Global" },
  { value: "na", label: "North America" },
  { value: "emea", label: "Europe / Middle East / Africa" },
  { value: "apac", label: "APAC" },
  { value: "latam", label: "LATAM" },
];

const CATEGORIES: Array<{ value: Category; label: string }> = [
  { value: "all", label: "All Categories" },
  { value: "saas", label: "SaaS" },
  { value: "mobile", label: "Mobile" },
  { value: "enterprise", label: "Enterprise" },
  { value: "api", label: "API" },
];

export function FilterPanel() {
  const { dateRange, region, category, setPreset, setCustomDates, setRegion, setCategory } =
    useAnalyticsFilters();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      preset: dateRange.preset,
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      region,
      category,
    },
    mode: "onChange",
  });

  // Keep form in sync if store changes (e.g. preset buttons on other pages).
  React.useEffect(() => {
    form.reset({
      preset: dateRange.preset,
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      region,
      category,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange.preset, dateRange.startDate, dateRange.endDate, region, category]);

  const preset = form.watch("preset");
  const startDate = form.watch("startDate");
  const endDate = form.watch("endDate");

  React.useEffect(() => {
    if (preset !== "custom") return;
    // Debounce quickly to avoid spamming state updates while typing.
    const t = window.setTimeout(() => {
      form
        .trigger(["startDate", "endDate"])
        .then((ok) => {
          if (!ok) return;
          setCustomDates(startDate, endDate);
        })
        .catch(() => undefined);
    }, 200);
    return () => window.clearTimeout(t);
  }, [endDate, form, preset, setCustomDates, startDate]);

  return (
    <Card className="backdrop-blur supports-[backdrop-filter]:bg-background/70 border-border/60 shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-base">Filters</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="space-y-1.5">
            <div className="text-sm font-medium">Date Range</div>
            <Select
              value={preset}
              onValueChange={(v) => {
                const next = v as DateRangePreset;
                setPreset(next);
                form.setValue("preset", next, { shouldValidate: true });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="last_7_days">Last 7 days</SelectItem>
                <SelectItem value="last_30_days">Last 30 days</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <div className="text-sm font-medium">Region</div>
            <Select
              value={region}
              onValueChange={(v) => {
                const next = v as Region;
                setRegion(next);
                form.setValue("region", next, { shouldValidate: true });
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REGIONS.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <div className="text-sm font-medium">Category</div>
            <Select
              value={category}
              onValueChange={(v) => {
                const next = v as Category;
                setCategory(next);
                form.setValue("category", next, { shouldValidate: true });
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Separator />

        {preset === "custom" ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="space-y-1.5">
              <div className="text-sm font-medium">Start</div>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => form.setValue("startDate", e.target.value, { shouldValidate: true })}
              />
            </div>
            <div className="space-y-1.5">
              <div className="text-sm font-medium">End</div>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => form.setValue("endDate", e.target.value, { shouldValidate: true })}
              />
              {form.formState.errors.endDate ? (
                <div className="text-xs text-destructive">
                  {form.formState.errors.endDate.message}
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="text-xs text-muted-foreground">
            Showing data from <span className="font-medium">{dateRange.startDate}</span> to{" "}
            <span className="font-medium">{dateRange.endDate}</span>.
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <div className="text-xs text-muted-foreground">Updates all charts instantly.</div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              const next: DateRangePreset = "last_7_days";
              setPreset(next);
              form.setValue("preset", next, { shouldValidate: true });
            }}
          >
            Quick reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

