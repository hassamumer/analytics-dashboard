"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, LayoutDashboard, Settings, FileText } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { env } from "@/lib/env";

const ITEMS: Array<{
  href: string;
  label: string;
  icon: React.ReactNode;
}> = [
  { href: "/", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: "/analytics/revenue", label: "Analytics", icon: <BarChart3 className="h-4 w-4" /> },
  { href: "/reports", label: "Reports", icon: <FileText className="h-4 w-4" /> },
  { href: "/settings", label: "Settings", icon: <Settings className="h-4 w-4" /> },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <aside
      className="hidden md:flex md:flex-col md:w-64 md:shrink-0 border-r border-border/60 bg-card/30 backdrop-blur-sm"
      aria-label="Primary navigation"
    >
      <div className="p-4">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary/20 to-transparent border border-border/60" />
          <div className="leading-tight">
            <div className="text-sm font-semibold">{env.appName}</div>
            <div className="text-xs text-muted-foreground">Enterprise SaaS</div>
          </div>
        </div>
      </div>

      <nav className="px-3 pb-4 space-y-1">
        {ITEMS.map((item) => {
          const active = item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className="block">
              <Button
                variant={active ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start gap-2 rounded-xl transition",
                  active ? "font-semibold" : "text-muted-foreground",
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </Button>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

