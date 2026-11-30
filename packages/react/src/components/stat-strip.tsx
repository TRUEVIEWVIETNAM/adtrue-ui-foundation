import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

/** Key figures in one frame separated by thin lines (a <dl>). */
export const StatStrip = part("at-stats", "dl", "StatStrip");
export const Stat = part("at-stats__item", "div", "Stat");
export const StatLabel = part("at-stats__label", "dt", "StatLabel");
export const StatValue = part("at-stats__value", "dd", "StatValue");
export const StatTotal = part("at-stats__total", "span", "StatTotal");

export interface StatDeltaProps extends HTMLAttributes<HTMLElement> {
  trend?: "up" | "down";
}
/** Change vs. previous period; trend colours it (success / danger text). */
export function StatDelta({ trend, className, ...rest }: StatDeltaProps) {
  return <dd className={cx("at-stats__delta", trend && `at-stats__delta--${trend}`, className)} {...rest} />;
}
