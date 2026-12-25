import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type ChipProps = { href: string; selected?: boolean; children: ReactNode };

/** A link styled as a chip, for shortcuts and filters that live in the URL */
export function Chip({ href, selected = false, children }: ChipProps) {
  return (
    <Link
      href={href}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "inline-flex min-h-11 items-center rounded-full border px-4",
        selected
          ? "border-primary bg-primary-tint font-semibold text-primary"
          : "border-border-control bg-surface hover:bg-primary-tint",
      )}
    >
      {children}
    </Link>
  );
}
