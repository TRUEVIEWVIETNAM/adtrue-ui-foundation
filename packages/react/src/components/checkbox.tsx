"use client";
import { useCallback, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../utils/cx";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** Visible label; omit and set aria-label for label-less checkboxes (e.g. table rows). */
  label?: ReactNode;
  /** Partly selected (DOM property, set on the input). */
  indeterminate?: boolean;
  /** Extra attributes for the label span. */
  labelProps?: React.HTMLAttributes<HTMLSpanElement>;
}

/** Select or clear an item; supports the indeterminate state. Props go to the <input>. */
export function Checkbox({ label, indeterminate, labelProps, className, ...rest }: CheckboxProps) {
  const ref = useCallback((el: HTMLInputElement | null) => {
    if (el) el.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);
  return (
    <label className={cx("at-checkbox", className)}>
      <input ref={ref} className="at-checkbox__input" type="checkbox" {...rest} />
      <span className="at-checkbox__box" />
      {label != null && <span className="at-checkbox__label" {...labelProps}>{label}</span>}
    </label>
  );
}
