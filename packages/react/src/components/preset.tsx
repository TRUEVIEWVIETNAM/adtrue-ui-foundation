"use client";
import { useId, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { renderIcon, type IconSource } from "../utils/icon";
import { useBehavior } from "../utils/use-behavior";

export type PresetValues = Record<string, string | string[]>;

export interface PresetProps extends HTMLAttributes<HTMLDivElement> {
  /** Name of the group, shown above (or, with inline, before) the buttons ("Chọn nhanh"). */
  label: ReactNode;
  /** Id of the label (aria-labelledby); generated when omitted. */
  labelId?: string;
  /** Icon before the label. */
  icon?: IconSource;
  /** 32px buttons instead of 36px. */
  size?: "sm";
  /** A grid of cells with a second line (time slots, dates). */
  tiles?: boolean;
  /** The label on the row of buttons (a short label such as "Ngày:"). */
  inline?: boolean;
  /** The values a button just put in the form (at:apply from @adtrue/js). */
  onApply?: (values: PresetValues) => void;
}

/**
 * Buttons that fill form fields with a common value (7 ngày tới, Sáng, T2–T6). Hidden until @adtrue/js runs; a click
 * sets every field named in the button's values in the nearest form, and aria-pressed follows the fields.
 */
export function Preset({ label, labelId, icon, size, tiles, inline, onApply, className, children, ...rest }: PresetProps) {
  const generated = useId();
  const id = labelId ?? generated;
  const ref = useBehavior<HTMLDivElement>({ onApply });
  return (
    <div
      ref={ref}
      className={cx("at-preset", size && `at-preset--${size}`, tiles && "at-preset--tiles", inline && "at-preset--inline", className)}
      role="group"
      aria-labelledby={id}
      data-at-preset=""
      data-at-js-only=""
      hidden
      {...rest}
    >
      <span className="at-preset__label" id={id}>
        {renderIcon(icon, 16)}
        {label}
      </span>
      <div className="at-preset__list">{children}</div>
    </div>
  );
}

export interface PresetItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "type"> {
  /** Field name → value (a list for a checkbox group or a multiple select); dates as ISO, times as HH:MM. */
  values: PresetValues;
  /** Second line: what the button fills in ("15/12 – 21/12"), or why it is disabled. */
  hint?: ReactNode;
}

/** One button of a Preset. aria-pressed is owned by @adtrue/js once it runs. */
export function PresetItem({ values, hint, className, children, ...rest }: PresetItemProps) {
  return (
    <button className={cx("at-preset__item", className)} type="button" aria-pressed="false" data-at-preset-values={JSON.stringify(values)} {...rest}>
      <Icon name="check" size={16} className="at-preset__check" />
      <span className="at-preset__body">
        {children}
        {hint != null && <span className="at-preset__hint">{hint}</span>}
      </span>
    </button>
  );
}
