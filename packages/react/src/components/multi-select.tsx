"use client";
import { useId } from "react";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";

export interface MultiSelectOption {
  label: string;
  value?: string;
}
export interface MultiSelectProps {
  /** Control height xs–xl (28–52px). */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  id: string;
  /** Visible label text (also the search input's accessible name). */
  label: string;
  name?: string;
  options: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Sets aria-invalid="true" on the native select; @adtrue/js mirrors it to the search input. Point aria-describedby at the error. */
  invalid?: boolean;
  "aria-describedby"?: string;
}
/** Pick several values shown as tags; drives a hidden native <select multiple> for the form. */
export function MultiSelect({ id, label, name, options, value, defaultValue, onValueChange, size, invalid, "aria-describedby": describedBy }: MultiSelectProps) {
  const listId = useId();
  const { ref, node, rev } = useBehaviorNode<HTMLDivElement>({ onChange: (v) => onValueChange?.(v as string[]) });
  useControlledValue(node, value, rev);
  const selected = new Set(value ?? defaultValue ?? []);
  return (
    <div ref={ref} className={size && size !== "md" ? `at-multiselect at-multiselect--${size}` : "at-multiselect"} data-at-multiselect="">
      <select className="at-multiselect__native" id={id} name={name} multiple hidden defaultValue={[...selected]} aria-invalid={invalid ? true : undefined} aria-describedby={describedBy}>
        {options.map((o) => (
          <option key={o.value ?? o.label} value={o.value}>{o.label}</option>
        ))}
      </select>
      <div className="at-multiselect__control">
        <input className="at-multiselect__input" type="text" autoComplete="off" aria-label={label} role="combobox" aria-autocomplete="list" aria-controls={listId} aria-expanded="false" />
      </div>
      <ul className="at-multiselect__listbox" id={listId} role="listbox" aria-multiselectable="true" hidden />
    </div>
  );
}
