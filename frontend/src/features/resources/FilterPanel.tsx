"use client";

import { useId, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

/** Always open on wide screens; a show and hide section on phones */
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
        className="lg:hidden"
        data-filter-toggle
      >
        {label}
      </Button>
      <div id={id} data-filter-panel className={cn("flex-col gap-4 lg:flex", open ? "flex" : "hidden")}>
        {children}
      </div>
      {/* Without JavaScript the button cannot work, so show the filters */}
      <noscript>
        <style>{"[data-filter-panel]{display:flex}[data-filter-toggle]{display:none}"}</style>
      </noscript>
    </div>
  );
}
