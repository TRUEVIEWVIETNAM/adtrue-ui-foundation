import type { InputHTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role"> {
  label: ReactNode;
}

/** Turns a setting on or off immediately (checkbox with role="switch"). */
export function Switch({ label, className, ...rest }: SwitchProps) {
  return (
    <label className={cx("at-switch", className)}>
      <input className="at-switch__input" type="checkbox" role="switch" {...rest} />
      <span className="at-switch__track" />
      <span className="at-switch__label">{label}</span>
    </label>
  );
}
