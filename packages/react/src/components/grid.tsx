import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  /** Columns from 1024px (2 from 768px, 1 on phones). */
  cols?: 2 | 3 | 4;
  /** Small tiles (thumbnails): 2 columns on phones, 3 from 768px, 4 from 1024px. Overrides cols. */
  dense?: boolean;
  /** Wide main column + narrow side column (2fr 1fr) from 1024px, stacked below; aside-main puts the side column first. Overrides cols and dense. */
  layout?: "main-aside" | "aside-main";
}

/** A 2–4 column grid that becomes one column on phones. */
export function Grid({ cols, dense, layout, className, ...rest }: GridProps) {
  const mod = layout ? `at-grid--${layout}` : dense ? "at-grid--dense" : cols && `at-grid--cols-${cols}`;
  return <div className={cx("at-grid", mod, className)} {...rest} />;
}
export const GridCell = part("at-grid__cell", "div", "GridCell");
