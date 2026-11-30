"use client";
import { useId, type InputHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";

export interface ComboboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue"> {
  options: string[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}
/** Type to filter suggestions (diacritic-insensitive). Give it an id + <label for>, or aria-label. */
export function Combobox({ options, value, defaultValue, onValueChange, className, ...rest }: ComboboxProps) {
  const listId = useId();
  const { ref, node, rev } = useBehaviorNode<HTMLDivElement>({ onChange: (v) => onValueChange?.(v as string) });
  useControlledValue(node, value, rev);
  return (
    <div ref={ref} className="at-combobox" data-at-combobox="">
      <input
        className={cx("at-input", "at-combobox__input", className)}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded="false"
        defaultValue={value ?? defaultValue}
        {...rest}
      />
      <datalist id={rest.id ? `${rest.id}-list` : undefined}>
        {options.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
      <ul className="at-combobox__listbox" id={listId} role="listbox" hidden />
    </div>
  );
}
