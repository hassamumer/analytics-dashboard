"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { usePathname } from "next/navigation";
import { Bell, Search, User } from "lucide-react";

import { useAnalyticsFilters } from "@/features/filters/analyticsFiltersStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";

export function TopNav() {
  const pathname = usePathname();
  const { theme, setTheme, systemTheme } = useTheme();
  const { search, setSearch } = useAnalyticsFilters();

  const effectiveTheme = theme === "system" ? systemTheme : theme;
  const isDark = effectiveTheme === "dark";

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-sm">
      <div className="px-4 py-3 flex items-center gap-3">
        <div className="md:hidden flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary/20 to-transparent border border-border/60" />
        </div>

        <div className="hidden md:block">
          <div className="text-sm font-semibold">
            {pathname.startsWith("/analytics") ? "Analytics" : "Dashboard"}
          </div>
          <div className="text-xs text-muted-foreground">Live insights for your business.</div>
        </div>

        <div className="flex-1" />

        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users, email, status..."
            aria-label="Search analytics table"
          />
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="ml-2 relative"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-500 border-2 border-background" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2 ml-1">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Account</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Appearance</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="px-2 py-1.5 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-sm font-medium">Dark mode</div>
                <div className="text-xs text-muted-foreground">Persisted theme</div>
              </div>
              <Switch
                checked={isDark}
                onCheckedChange={(v) => setTheme(v ? "dark" : "light")}
                aria-label="Toggle dark mode"
              />
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setTheme("system")}>
              Use system theme
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

