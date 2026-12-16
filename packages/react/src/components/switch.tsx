import type { InputHTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import { inputLock, type LockProps } from "../utils/lock";

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role" | "size" | "readOnly">, LockProps {
  /** Box size: sm 16px, md 20px (default), lg 24px. */
  size?: "sm" | "md" | "lg";
  label: ReactNode;
}

/** Turns a setting on or off immediately (checkbox with role="switch"). */
export function Switch({ label, size, readOnly, invalid, className, ...rest }: SwitchProps) {
  return (
    <label className={cx("at-switch", size && size !== "md" && `at-switch--${size}`, className)}>
      <input className="at-switch__input" type="checkbox" role="switch" {...inputLock({ readOnly, invalid })} {...rest} />
      <span className="at-switch__track" />
      <span className="at-switch__label">{label}</span>
    </label>
  );
}
