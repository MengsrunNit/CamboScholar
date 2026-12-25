import type { ReactNode } from "react";

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-control bg-primary-tint px-2 py-0.5 text-sm text-primary">
      {children}
    </span>
  );
}
