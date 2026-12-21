import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import { type LockProps } from "../utils/lock";

export interface SegmentedOption {
  label: ReactNode;
  value?: string;
  disabled?: boolean;
  /** URL of this view. When every option has one, the control renders links (aria-current on defaultIndex), no radios. */
  href?: string;
}
export interface SegmentedControlProps extends HTMLAttributes<HTMLDivElement>, LockProps {
  /** Accessible name of the radio group. */
  label: string;
  /** Radio name (not used by the link form). */
  name?: string;
  options: SegmentedOption[];
  /** Index of the option checked at first render. */
  defaultIndex?: number;
}
/** 2–5 mutually exclusive options built on native radios, or links when the view lives in the URL (?range=). */
export function SegmentedControl({ label, name, options, defaultIndex = 0, readOnly, invalid, className, ...rest }: SegmentedControlProps) {
  if (options.length > 0 && options.every((o) => o.href)) {
    return (
      <nav className={cx("at-segmented", className)} aria-label={label} {...rest}>
        {options.map((o, i) => (
          <span key={i} className="at-segmented__item">
            <a className="at-segmented__label" href={o.href} aria-current={i === defaultIndex ? "page" : undefined}>{o.label}</a>
          </span>
        ))}
      </nav>
    );
  }
  return (
    <div className={cx("at-segmented", className)} role="radiogroup" aria-label={label} aria-readonly={readOnly ? true : undefined} aria-invalid={invalid ? true : undefined} {...rest}>
      {options.map((o, i) => (
        <label key={i} className="at-segmented__item">
          <input className="at-segmented__input" type="radio" name={name} value={o.value} defaultChecked={i === defaultIndex} disabled={o.disabled} />
          <span className="at-segmented__label">{o.label}</span>
        </label>
      ))}
    </div>
  );
}
