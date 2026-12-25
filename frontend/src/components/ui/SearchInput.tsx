import type { ComponentProps } from "react";
import { TextInput } from "./TextInput";

type SearchInputProps = Omit<ComponentProps<typeof TextInput>, "type" | "hideLabel">;

export function SearchInput(props: SearchInputProps) {
  return <TextInput type="search" enterKeyHint="search" hideLabel {...props} />;
}
