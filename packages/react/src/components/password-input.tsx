"use client";
import type { InputHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Height xs–xl: 28 / 32 / 36 / 44 / 52px. */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Sets aria-invalid="true". Point aria-describedby at the error. */
  invalid?: boolean;
}

/** Password field with a show / hide toggle (JS). Pair with a <label for>. */
export function PasswordInput({ size, invalid, className, ...rest }: PasswordInputProps) {
  const ref = useBehavior<HTMLDivElement>();
  return (
    <div ref={ref} className="at-password-input" data-at-password-input="">
      <input className={cx("at-input", size && size !== "md" && `at-input--${size}`, "at-password-input__control", className)} type="password" aria-invalid={invalid ? true : undefined} {...rest} />
    </div>
  );
}
