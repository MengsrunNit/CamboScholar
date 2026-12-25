import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type FieldProps = {
  label: string;
  error?: string;
  /** Keeps the label for screen readers only, for example on a search box */
  hideLabel?: boolean;
};

export type ControlProps = {
  id: string;
  className: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

export function Field({
  label,
  error,
  hideLabel,
  id,
  children,
}: FieldProps & { id?: string; children: (control: ControlProps) => ReactNode }) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const errorId = `${controlId}-error`;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={controlId} className={cn("font-semibold", hideLabel && "sr-only")}>
        {label}
      </label>
      {children({
        id: controlId,
        className: cn(
          "min-h-11 w-full rounded-control border bg-surface px-3",
          error ? "border-danger" : "border-border-control",
        ),
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
