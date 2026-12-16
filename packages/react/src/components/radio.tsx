import type { FieldsetHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import { groupLock, type LockProps } from "../utils/lock";

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Box size: sm 16px, md 20px (default), lg 24px. */
  size?: "sm" | "md" | "lg";
  label: ReactNode;
}

/** One radio option. Group several in a RadioGroup. Props go to the <input>. */
export function Radio({ label, size, className, ...rest }: RadioProps) {
  return (
    <label className={cx("at-radio", size && size !== "md" && `at-radio--${size}`, className)}>
      <input className="at-radio__input" type="radio" {...rest} />
      <span className="at-radio__box" />
      <span className="at-radio__label">{label}</span>
    </label>
  );
}

export interface RadioGroupProps extends FieldsetHTMLAttributes<HTMLFieldSetElement>, LockProps {
  legend: ReactNode;
}

/** <fieldset> with a <legend> around radios. */
export function RadioGroup({ legend, readOnly, invalid, className, children, ...rest }: RadioGroupProps) {
  return (
    <fieldset className={cx("at-radio__group", className)} {...groupLock({ readOnly, invalid })} {...rest}>
      <legend className="at-radio__legend">{legend}</legend>
      {children}
    </fieldset>
  );
}
