type CheckboxGroupProps = {
  legend: string;
  name: string;
  options: { value: string; label: string }[];
  defaultSelected?: string[];
};

/** Real checkboxes drawn as toggle chips, so they work in a plain form */
export function CheckboxGroup({ legend, name, options, defaultSelected = [] }: CheckboxGroupProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-text-muted">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="relative flex min-h-11 items-center rounded-control border border-border-control bg-surface px-4 has-checked:border-primary has-checked:bg-primary has-checked:text-surface has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
          >
            {/* Invisible, but covers the whole chip so a click anywhere toggles it */}
            <input
              type="checkbox"
              name={name}
              value={option.value}
              defaultChecked={defaultSelected.includes(option.value)}
              className="absolute inset-0 cursor-pointer appearance-none rounded-control"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
