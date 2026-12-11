"use client";
import { useId, type InputHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";

export interface TimePickerProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "type" | "size"> {
  /** Input height xs–xl (28–52px). */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Minutes between options (default 15). */
  step?: number;
  /** HH:mm:ss: the list stays in minutes (step), seconds are typed. */
  seconds?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}
/** 24-hour HH:mm (or HH:mm:ss) text input with a stepped list; not <input type=time>, which follows the OS clock. */
export function TimePicker({ size, step = 15, seconds, value, defaultValue, onValueChange, className, ...rest }: TimePickerProps) {
  const listId = useId();
  const { ref, node, rev } = useBehaviorNode<HTMLDivElement>({ onChange: (v) => onValueChange?.(v as string) });
  useControlledValue(node, value, rev);
  return (
    <div ref={ref} className="at-timepicker" data-at-timepicker="" data-step={step} data-seconds={seconds ? "" : undefined}>
      <input
        className={cx("at-input", size && size !== "md" && `at-input--${size}`, "at-timepicker__input", className)}
        type="text"
        inputMode="numeric"
        placeholder={seconds ? "HH:mm:ss" : "HH:mm"}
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
