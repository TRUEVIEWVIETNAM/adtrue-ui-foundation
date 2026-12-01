import type { HTMLAttributes, ReactNode } from "react";
import { ringPath } from "@adtrue/js/ring";
import type { ToneColor } from "./button";
import { cx } from "../utils/cx";

export interface RingProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, "role"> {
  /** 0–100. */
  value: number;
  /** Accessible name. */
  label: string;
  /** Text in the middle. Default: "72%". */
  display?: ReactNode;
  /** Diameter in px. Default 120. */
  size?: number;
  /** Stroke width in px. Default 12. */
  thickness?: number;
  color?: ToneColor;
}

/** Circular progress with a label in the middle (Mantine RingProgress). */
export function RingProgress({ value, label, display, size = 120, thickness = 12, color, className, ...rest }: RingProgressProps) {
  const { r, dasharray, dashoffset } = ringPath(value, size, thickness);
  const c = size / 2;
  return (
    <div className={cx("at-ring-progress", color && `at-ring-progress--${color}`, className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label} {...rest}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false">
        <circle className="at-ring-progress__track" cx={c} cy={c} r={r} strokeWidth={thickness} />
        <circle className="at-ring-progress__value" cx={c} cy={c} r={r} strokeWidth={thickness} strokeDasharray={dasharray} strokeDashoffset={dashoffset} />
      </svg>
      <span className="at-ring-progress__label">{display ?? `${value}%`}</span>
    </div>
  );
}
