"use client";
import { useId, type InputHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";

export interface TimePickerProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "type" | "size"> {
  /** Input height xs–xl (28–52px). */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Minutes between options (default 15). */
  step?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}
/** HH:mm input with a stepped list. */
export function TimePicker({ size, step = 15, value, defaultValue, onValueChange, className, ...rest }: TimePickerProps) {
  const listId = useId();
  const { ref, node, rev } = useBehaviorNode<HTMLDivElement>({ onChange: (v) => onValueChange?.(v as string) });
  useControlledValue(node, value, rev);
  return (
    <div ref={ref} className="at-timepicker" data-at-timepicker="" data-step={step}>
      <input
        className={cx("at-input", size && size !== "md" && `at-input--${size}`, "at-timepicker__input", className)}
        type="text"
        inputMode="numeric"
        placeholder="HH:mm"
        role="combobox"
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded="false"
        defaultValue={value ?? defaultValue}
        {...rest}
      />
      <ul className="at-timepicker__listbox" id={listId} role="listbox" hidden />
    </div>
  );
}
