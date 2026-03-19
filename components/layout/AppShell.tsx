"use client";

import * as React from "react";

import { SidebarNav } from "@/components/layout/SidebarNav";
import { TopNav } from "@/components/layout/TopNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex flex-1">
        <SidebarNav />
        <div className="flex-1 flex flex-col">
          <TopNav />
          <main className="flex-1 px-4 py-6 md:px-8 bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.08),transparent_55%)]">
            <div className="max-w-7xl mx-auto space-y-6">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}

