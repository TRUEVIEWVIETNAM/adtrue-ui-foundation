import type { ControlSize } from "./button";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import { mods } from "../utils/part";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> {
  /** xs–xl: 28 / 32 / 36 / 44 / 52px. */
  size?: ControlSize;
  /** Icon or text before the value; wraps the input in at-input__wrap. */
  prefix?: ReactNode;
  /** Unit or icon after the value. */
  suffix?: ReactNode;
  /** Sets aria-invalid="true". Point aria-describedby at the error. */
  invalid?: boolean;
}

/** Single-line text input. Pair with a <label for> (see FormField). */
export function Input({ size, prefix, suffix, invalid, className, ...rest }: InputProps) {
  const input = (
    <input
      className={cx("at-input", mods("at-input", { [size ?? ""]: size && size !== "md", prefix: prefix != null, suffix: suffix != null }), className)}
      aria-invalid={invalid ? true : undefined}
      {...rest}
    />
  );
  if (prefix == null && suffix == null) return input;
  return (
    <div className="at-input__wrap">
      {prefix != null && <span className="at-input__prefix">{prefix}</span>}
      {input}
      {suffix != null && <span className="at-input__suffix">{suffix}</span>}
    </div>
  );
}
