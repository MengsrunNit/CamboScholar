type CheckboxGroupProps = {
  legend: string;
  name: string;
  options: { value: string; label: string }[];
  defaultSelected?: string[];
};

export function CheckboxGroup({ legend, name, options, defaultSelected = [] }: CheckboxGroupProps) {
  return (
    <fieldset>
      <legend className="font-semibold">{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            name={name}
            value={option.value}
            defaultChecked={defaultSelected.includes(option.value)}
            className="size-5 shrink-0 accent-primary"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
