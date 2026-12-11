import type { CSSProperties, HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** 0–100. */
  value: number;
  /** Status color of the bar (primary when unset). */
  color?: "success" | "warning" | "danger" | "info";
}
/** A 6px bar showing percentage complete. Give it aria-label or aria-labelledby. */
export function Progress({ value, color, className, style, ...rest }: ProgressProps) {
  return (
    <div
      className={cx("at-progress", color && `at-progress--${color}`, className)}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{ ...style, ["--at-progress" as string]: `${value}%` } as CSSProperties}
      {...rest}
    >
      <span className="at-progress__bar" />
    </div>
  );
}
export const ProgressLabel = part("at-progress__label", "p", "ProgressLabel");
