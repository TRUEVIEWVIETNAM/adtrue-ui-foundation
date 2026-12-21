"use client";
import { useCallback, type FieldsetHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../utils/cx";
import { inputLock, type LockProps } from "../utils/lock";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size" | "readOnly">, LockProps {
  /** Box size: sm 16px, md 20px (default), lg 24px. */
  size?: "sm" | "md" | "lg";
  /** Visible label; omit and set aria-label for label-less checkboxes (e.g. table rows). */
  label?: ReactNode;
  /** Partly selected (DOM property, set on the input). */
  indeterminate?: boolean;
  /** Extra attributes for the label span. */
  labelProps?: React.HTMLAttributes<HTMLSpanElement>;
}

/** Select or clear an item; supports the indeterminate state. Props go to the <input>. */
export function Checkbox({ label, size, indeterminate, labelProps, readOnly, invalid, className, ...rest }: CheckboxProps) {
  const ref = useCallback((el: HTMLInputElement | null) => {
    if (el) el.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);
  return (
    <label className={cx("at-checkbox", size && size !== "md" && `at-checkbox--${size}`, className)}>
      <input ref={ref} className="at-checkbox__input" type="checkbox" {...inputLock({ readOnly, invalid })} {...rest} />
      <span className="at-checkbox__box" />
      {label != null && <span className="at-checkbox__label" {...labelProps}>{label}</span>}
    </label>
  );
}

export interface CheckboxGroupProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  legend: ReactNode;
}

/** <fieldset> with a <legend> around checkboxes that answer one question (several may be chosen). */
export function CheckboxGroup({ legend, className, children, ...rest }: CheckboxGroupProps) {
  return (
    <fieldset className={cx("at-checkbox__group", className)} {...rest}>
      <legend className="at-checkbox__legend">{legend}</legend>
      {children}
    </fieldset>
  );
}
