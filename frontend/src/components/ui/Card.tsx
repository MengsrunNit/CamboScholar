import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type CardProps = ComponentProps<"div"> & {
  /** Turn off for content that reaches the edges, such as a cover */
  padded?: boolean;
};

export function Card({ padded = true, className, ...props }: CardProps) {
  return (
    <div
      className={cn("rounded-card border border-border bg-surface", padded && "p-4", className)}
      {...props}
    />
  );
}
