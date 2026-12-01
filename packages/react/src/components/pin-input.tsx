"use client";
import type { InputHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface PinInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size" | "maxLength" | "value"> {
  /** Height xs–xl: 28 / 32 / 36 / 44 / 52px. */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Number of cells. Default 6. */
  length?: number;
  /** Called with the joined code on every change. */
  onValueChange?: (value: string) => void;
}

/** OTP / PIN entry: one cell per digit (JS) over a single field that submits the code. Pair with a <label for>. */
export function PinInput({ size, length = 6, onValueChange, className, ...rest }: PinInputProps) {
  const ref = useBehavior<HTMLDivElement>({ onChange: (v) => onValueChange?.(v as string) });
  return (
    <div ref={ref} className={cx("at-pin-input", size && size !== "md" && `at-pin-input--${size}`)} data-at-pin-input="" data-length={length}>
      <input className={cx("at-input", size && size !== "md" && `at-input--${size}`, "at-pin-input__single", className)} inputMode="numeric" autoComplete="one-time-code" maxLength={length} {...rest} />
    </div>
  );
}
