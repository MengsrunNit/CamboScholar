"use client";

import { useId, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

/** Hidden until asked for, on every screen size */
export function FilterPanel({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="secondary"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="self-start"
        data-filter-toggle
      >
        {label}
      </Button>
      <div
        id={id}
        data-filter-panel
        className={cn(
          "gap-4 rounded-card border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4",
          open ? "grid" : "hidden",
        )}
      >
        {children}
      </div>
      {/* Without JavaScript the button cannot work, so show the filters */}
      <noscript>
        <style>{"[data-filter-panel]{display:grid}[data-filter-toggle]{display:none}"}</style>
      </noscript>
    </div>
  );
}
