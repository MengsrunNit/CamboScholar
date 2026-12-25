import type { ComponentProps } from "react";
import { Field, type FieldProps } from "./Field";

type SelectProps = Omit<ComponentProps<"select">, "className"> &
  FieldProps & { options: { value: string; label: string }[] };

export function Select({ label, error, hideLabel, id, options, ...props }: SelectProps) {
  return (
    <Field label={label} error={error} hideLabel={hideLabel} id={id}>
      {(control) => (
        <select {...props} {...control}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
