import type { ReactNode } from "react";

type ErrorStateProps = { title: string; description: string; action?: ReactNode };

export function ErrorState({ title, description, action }: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-2 rounded-card border border-danger bg-surface p-8 text-center">
      <h2 className="text-lg font-semibold text-danger">{title}</h2>
      <p>{description}</p>
      {action}
    </div>
  );
}
