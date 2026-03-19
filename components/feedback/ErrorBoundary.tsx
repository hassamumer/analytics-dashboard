"use client";

import * as React from "react";
import { ErrorBoundary as ReactErrorBoundary } from "react-error-boundary";
import { Button } from "@/components/ui/button";

export function ErrorBoundary({
  children,
  onReset,
}: {
  children: React.ReactNode;
  onReset?: () => void;
}) {
  return (
    <ReactErrorBoundary
      fallbackRender={({ error, resetErrorBoundary }) => (
        <div className="rounded-xl border border-border/60 bg-card/60 backdrop-blur-sm p-6">
          <div className="text-lg font-semibold">Something went wrong</div>
          <div className="mt-1 text-sm text-muted-foreground">
            {(error instanceof Error ? error : new Error(String(error))).message}
          </div>
          <div className="mt-4">
            <Button
              onClick={() => {
                resetErrorBoundary();
                onReset?.();
              }}
            >
              Retry
            </Button>
          </div>
        </div>
      )}
    >
      {children}
    </ReactErrorBoundary>
  );
}

