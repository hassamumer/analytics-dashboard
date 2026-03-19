"use client";

import * as React from "react";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "react-hook-form";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

import { cn } from "@/lib/utils";

import { zodResolver } from "@hookform/resolvers/zod";

const schema = z.object({
  workspaceName: z.string().min(2).max(60),
  timezone: z.string().min(1),
  retentionDays: z
    .number()
    .min(7, "Retention must be at least 7 days")
    .max(365, "Retention cannot exceed 365 days"),
  notifyEmail: z.boolean(),
  notifySlack: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Kolkata",
  "Asia/Singapore",
];

export function SettingsContent() {
  const [saving, setSaving] = React.useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      workspaceName: "Pulse Analytics Workspace",
      timezone: "UTC",
      retentionDays: 90,
      notifyEmail: true,
      notifySlack: false,
    },
    mode: "onChange",
  });

  function onSubmit(values: FormValues) {
    setSaving(true);
    // Simulate saving with a small delay.
    window.setTimeout(() => {
      setSaving(false);
      toast.success(`Settings saved for ${values.workspaceName}`);
    }, 650);
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <div className="text-sm text-muted-foreground">
          Workspace preferences, notifications, and data retention controls.
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <Card className="border-border/60 bg-card/60 backdrop-blur-sm shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Workspace preferences</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                className="space-y-5"
                onSubmit={form.handleSubmit((v) => onSubmit(v))}
                aria-label="Workspace preferences form"
              >
                <div className="space-y-2">
                  <div className="text-sm font-medium">Workspace name</div>
                  <Input
                    {...form.register("workspaceName")}
                    aria-invalid={Boolean(form.formState.errors.workspaceName)}
                    placeholder="Company or tenant name"
                  />
                  {form.formState.errors.workspaceName ? (
                    <div className="text-xs text-destructive">
                      {form.formState.errors.workspaceName.message}
                    </div>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Timezone</div>
                    <Select
                      value={form.watch("timezone")}
                      onValueChange={(v) => form.setValue("timezone", v, { shouldValidate: true })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIMEZONES.map((tz) => (
                          <SelectItem key={tz} value={tz}>
                            {tz}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium">Data retention (days)</div>
                    <Input
                      type="number"
                      min={7}
                      max={365}
                      value={form.watch("retentionDays")}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        form.setValue("retentionDays", v, { shouldValidate: true });
                      }}
                      aria-invalid={Boolean(form.formState.errors.retentionDays)}
                    />
                    {form.formState.errors.retentionDays ? (
                      <div className="text-xs text-destructive">
                        {form.formState.errors.retentionDays.message}
                      </div>
                    ) : (
                      <div className="text-xs text-muted-foreground">
                        Helps control cost and compliance.
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="text-sm font-medium">Notifications</div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-sm">Email reports</div>
                      <div className="text-xs text-muted-foreground">
                        Receive status updates and exports.
                      </div>
                    </div>
                    <Switch
                      checked={form.watch("notifyEmail")}
                      onCheckedChange={(v) => form.setValue("notifyEmail", v, { shouldValidate: true })}
                      aria-label="Toggle email notifications"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-sm">Slack alerts</div>
                      <div className="text-xs text-muted-foreground">
                        Push failures and SLA warnings.
                      </div>
                    </div>
                    <Switch
                      checked={form.watch("notifySlack")}
                      onCheckedChange={(v) => form.setValue("notifySlack", v, { shouldValidate: true })}
                      aria-label="Toggle Slack notifications"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs text-muted-foreground">
                    Changes are applied immediately (simulated).
                  </div>
                  <Button type="submit" disabled={saving || !form.formState.isValid}>
                    {saving ? "Saving..." : "Save changes"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/60 backdrop-blur-sm shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">API access (mock)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-sm font-medium">Production key</div>
                  <div className="text-xs text-muted-foreground">
                    Key ID: <span className="font-mono">pk_live_9f3a</span>
                  </div>
                </div>
                <Badge variant="secondary">Rotatable</Badge>
              </div>

              <div className="flex items-center gap-3">
                <Input value="••••••••••••••••••••••••••" readOnly />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => toast.success("API key rotation queued")}
                  className={cn("shrink-0")}
                >
                  Regenerate
                </Button>
              </div>
              <div className="text-xs text-muted-foreground">
                In a real implementation this would call a secure backend endpoint.
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <Card className="border-border/60 bg-card/60 backdrop-blur-sm shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Connected workspace</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="text-xs text-muted-foreground">Workspace</div>
                <div className="text-sm font-medium">
                  {form.watch("workspaceName")}
                </div>
                <div className="text-xs text-muted-foreground">
                  Region: Global · Plan: Enterprise
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="text-xs text-muted-foreground">Status</div>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium">Healthy</div>
                    <div className="text-xs text-muted-foreground">
                      Last sync: just now (simulated).
                    </div>
                  </div>
                  <Badge variant="default">OK</Badge>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() => toast.success("Workspace sync triggered")}
                className="w-full"
              >
                Trigger sync
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

