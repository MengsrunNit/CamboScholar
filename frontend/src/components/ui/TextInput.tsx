import type { ComponentProps } from "react";
import { Field, type FieldProps } from "./Field";

type TextInputProps = Omit<ComponentProps<"input">, "className"> & FieldProps;

export function TextInput({ label, error, hideLabel, id, type = "text", ...props }: TextInputProps) {
  return (
    <Field label={label} error={error} hideLabel={hideLabel} id={id}>
      {(control) => <input type={type} {...props} {...control} />}
    </Field>
  );
}
