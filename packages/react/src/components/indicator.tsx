import type { HTMLAttributes, ReactNode } from "react";
import type { ToneColor } from "./button";
import { cx } from "../utils/cx";

export interface IndicatorProps extends HTMLAttributes<HTMLSpanElement> {
  /** Count or short text in the dot; none = a plain dot. */
  label?: ReactNode;
  /** What the dot means, for screen readers (the dot itself is aria-hidden). */
  labelText?: string;
  color?: ToneColor;
  position?: "top-end" | "top-start" | "bottom-end" | "bottom-start";
  /** Pulse (off with reduced motion). */
  processing?: boolean;
  children: ReactNode;
}

/** A dot or count on the corner of an element (Mantine Indicator). */
export function Indicator({ label, labelText, color, position = "top-end", processing, className, children, ...rest }: IndicatorProps) {
  return (
    <span className={cx("at-indicator", color && `at-indicator--${color}`, position !== "top-end" && `at-indicator--${position}`, processing && "at-indicator--processing", className)} {...rest}>
      {children}
      <span className="at-indicator__dot" aria-hidden="true">
        {label}
      </span>
      {labelText && <span className="at-sr-only">{labelText}</span>}
    </span>
  );
}
