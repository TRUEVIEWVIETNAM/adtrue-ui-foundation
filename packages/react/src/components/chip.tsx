import type { AnchorHTMLAttributes, ButtonHTMLAttributes, FieldsetHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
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

interface ChipLook {
  /** Look when pressed / current: filled (default), light, outline. */
  variant?: "filled" | "light" | "outline";
  color?: ToneColor;
  /** sm / md / lg: 28 / 32 / 36px. */
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}
const chipRoot = ({ variant, color, size }: Omit<ChipLook, "children">) =>
  cx("at-chip", toneClasses("at-chip", variant === "filled" ? undefined : variant, color, size));

export interface ChipButtonProps extends ChipLook, Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color" | "children"> {
  /** On / off (aria-pressed). */
  pressed?: boolean;
}
/** A filter that acts at once: a toggle button drawn as a chip. */
export function ChipButton({ pressed = false, variant, color, size, className, children, type = "button", ...rest }: ChipButtonProps) {
  return (
    <span className={cx(chipRoot({ variant, color, size }), className)}>
      <button type={type} className="at-chip__label" aria-pressed={pressed} {...rest}>
        <Icon name="check" size={16} />
        {children}
      </button>
    </span>
  );
}

export interface ChipLinkProps extends ChipLook, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "color" | "children"> {
  href: string;
  /** The filter of the current URL (aria-current="page"). */
  current?: boolean;
}
/** A filter kept in the URL: a link drawn as a chip, aria-current on the active one. */
export function ChipLink({ href, current, variant, color, size, className, children, ...rest }: ChipLinkProps) {
  return (
    <span className={cx(chipRoot({ variant, color, size }), className)}>
      <a className="at-chip__label" href={href} aria-current={current ? "page" : undefined} {...rest}>
        <Icon name="check" size={16} />
        {children}
      </a>
    </span>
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
