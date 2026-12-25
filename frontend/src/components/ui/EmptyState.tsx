import type { ReactNode } from "react";

type EmptyStateProps = { title: string; description: string; action?: ReactNode };

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-card border border-dashed border-border-control p-8 text-center">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-text-muted">{description}</p>
      {action}
    </div>
  );
}
