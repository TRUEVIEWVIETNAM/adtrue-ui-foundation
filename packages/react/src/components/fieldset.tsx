import type { FieldsetHTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";

export interface FieldsetProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  legend: ReactNode;
  /** default: bordered card; filled: light gray background; unstyled: no frame. */
  variant?: "default" | "filled" | "unstyled";
}

/** Groups related form fields under a legend (Mantine Fieldset). */
export function Fieldset({ legend, variant = "default", className, children, ...rest }: FieldsetProps) {
  return (
    <fieldset className={cx("at-fieldset", variant !== "default" && `at-fieldset--${variant}`, className)} {...rest}>
      <legend className="at-fieldset__legend">{legend}</legend>
      {children}
    </fieldset>
  );
}
