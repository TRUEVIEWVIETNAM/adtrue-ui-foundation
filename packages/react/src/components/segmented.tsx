import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";

export interface SegmentedOption {
  label: ReactNode;
  value?: string;
  disabled?: boolean;
}
export interface SegmentedControlProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name of the radio group. */
  label: string;
  /** Radio name. */
  name: string;
  options: SegmentedOption[];
  /** Index of the option checked at first render. */
  defaultIndex?: number;
}
/** 2–5 mutually exclusive options built on native radios. */
export function SegmentedControl({ label, name, options, defaultIndex = 0, className, ...rest }: SegmentedControlProps) {
  return (
    <div className={cx("at-segmented", className)} role="radiogroup" aria-label={label} {...rest}>
      {options.map((o, i) => (
        <label key={i} className="at-segmented__item">
          <input className="at-segmented__input" type="radio" name={name} value={o.value} defaultChecked={i === defaultIndex} disabled={o.disabled} />
          <span className="at-segmented__label">{o.label}</span>
        </label>
      ))}
    </div>
  );
}
