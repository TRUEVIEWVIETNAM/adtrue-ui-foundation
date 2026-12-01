import type { FieldsetHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import type { ToneColor } from "./button";
import { cx } from "../utils/cx";
import { toneClasses } from "../utils/tone";

export interface ChipProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** checkbox (several may be chosen, default) or radio (one of a group). */
  type?: "checkbox" | "radio";
  /** Look when checked: filled (default), light, outline. */
  variant?: "filled" | "light" | "outline";
  color?: ToneColor;
  /** sm / md / lg: 28 / 32 / 36px. */
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

/** Checkbox or radio drawn as a pill (Mantine Chip). Pure CSS; the native input keeps forms and keyboard working. */
export function Chip({ type = "checkbox", variant, color, size, className, children, ...rest }: ChipProps) {
  return (
    <label className={cx("at-chip", toneClasses("at-chip", variant === "filled" ? undefined : variant, color, size), className)}>
      <input className="at-chip__input" type={type} {...rest} />
      <span className="at-chip__label">
        <Icon name="check" size={16} />
        {children}
      </span>
    </label>
  );
}

export interface ChipGroupProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  legend: ReactNode;
}

/** <fieldset> with a <legend> around chips that answer one question. */
export function ChipGroup({ legend, className, children, ...rest }: ChipGroupProps) {
  return (
    <fieldset className={cx("at-chip__group", className)} {...rest}>
      <legend className="at-chip__legend">{legend}</legend>
      <div className="at-chip__list">{children}</div>
    </fieldset>
  );
}
