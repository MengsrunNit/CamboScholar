import { cn } from "@/lib/cn";

/** Placeholder shape while loading. Announce the loading state on the surrounding region. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("rounded-control bg-border motion-safe:animate-pulse", className)} />;
}
