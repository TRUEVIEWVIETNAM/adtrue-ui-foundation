import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  /** Columns from 1024px (2 from 768px, 1 on phones). */
  cols?: 2 | 3 | 4;
}

/** A 2–4 column grid that becomes one column on phones. */
export function Grid({ cols, className, ...rest }: GridProps) {
  return <div className={cx("at-grid", cols && `at-grid--cols-${cols}`, className)} {...rest} />;
}
export const GridCell = part("at-grid__cell", "div", "GridCell");
