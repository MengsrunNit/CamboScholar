import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-4 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

const variants = {
  primary: "bg-primary text-surface enabled:hover:bg-primary-hover",
  secondary: "border border-primary bg-surface text-primary enabled:hover:bg-primary-tint",
  text: "text-primary underline-offset-4 enabled:hover:underline",
};

type Variant = keyof typeof variants;

/** For links that should look like buttons */
export const buttonStyles = (variant: Variant, className?: string) =>
  cn(base, variants[variant], variant === "text" ? "hover:underline" : "hover:bg-primary-tint", className);

type ButtonProps = ComponentProps<"button"> & { variant?: Variant };

export function Button({ variant = "primary", type = "button", className, ...props }: ButtonProps) {
  return <button type={type} className={cn(base, variants[variant], className)} {...props} />;
}
