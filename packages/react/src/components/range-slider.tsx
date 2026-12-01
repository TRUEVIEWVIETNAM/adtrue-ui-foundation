"use client";
import type { FieldsetHTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface RangeSliderProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "defaultValue" | "onChange"> {
  legend: ReactNode;
  min?: number;
  max?: number;
  step?: number;
  /** Initial [from, to]. */
  defaultValue?: [number, number];
  /** Called with [from, to] when a thumb is released. */
  onValueChange?: (value: [number, number]) => void;
  /** Form names of the two bounds. */
  nameFrom?: string;
  nameTo?: string;
  /** Unit after each value in the shown range and aria-valuetext (e.g. " h"). */
  unit?: string;
  fromLabel?: string;
  toLabel?: string;
}

/** Range (from, to) on one track with two thumbs (JS); two native range inputs without JS. */
export function RangeSlider({ legend, min = 0, max = 100, step, defaultValue = [min, max], onValueChange, nameFrom, nameTo, unit, fromLabel = "Từ", toLabel = "Đến", className, ...rest }: RangeSliderProps) {
  const ref = useBehavior<HTMLFieldSetElement>({ onChange: (v) => onValueChange?.(v as [number, number]) });
  return (
    <fieldset ref={ref} className={cx("at-range-slider", className)} data-at-range-slider="" data-unit={unit} {...rest}>
      <legend className="at-range-slider__legend">{legend}</legend>
      <input className="at-range-slider__input" type="range" name={nameFrom} min={min} max={max} step={step} aria-label={fromLabel} defaultValue={defaultValue[0]} />
      <input className="at-range-slider__input" type="range" name={nameTo} min={min} max={max} step={step} aria-label={toLabel} defaultValue={defaultValue[1]} />
    </fieldset>
  );
}
