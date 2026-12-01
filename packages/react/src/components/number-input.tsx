"use client";
import type { InputHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Height xs–xl: 28 / 32 / 36 / 44 / 52px. */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Sets aria-invalid="true". Point aria-describedby at the error. */
  invalid?: boolean;
  /** Called with the number after a step button is pressed (null when empty). Typing fires the native onChange. */
  onValueChange?: (value: number | null) => void;
}

/** Number field with increment / decrement buttons (JS), clamped to min / max. Pair with a <label for>. */
export function NumberInput({ size, invalid, onValueChange, className, ...rest }: NumberInputProps) {
  const ref = useBehavior<HTMLDivElement>({ onChange: (v) => onValueChange?.(v as number | null) });
  return (
    <div ref={ref} className="at-number-input" data-at-number-input="">
      <input className={cx("at-input", size && size !== "md" && `at-input--${size}`, "at-number-input__control", className)} type="number" aria-invalid={invalid ? true : undefined} {...rest} />
    </div>
  );
}
