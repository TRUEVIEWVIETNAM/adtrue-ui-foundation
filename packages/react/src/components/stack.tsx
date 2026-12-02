import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { mods } from "../utils/part";

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  direction?: "column" | "row";
  wrap?: boolean;
  justify?: "between";
  align?: "center" | "end";
  gap?: 1 | 2 | 3 | 4 | 6 | 8;
  as?: "div" | "p" | "ul" | "section";
}

/** Lays out items vertically or horizontally with token spacing. */
export function Stack({ direction, wrap, justify, align, gap, as = "div", className, ...rest }: StackProps) {
  const Tag = as as "div";
  return (
    <Tag
      className={cx("at-stack", mods("at-stack", { row: direction === "row", wrap, between: justify === "between", center: align === "center", "align-end": align === "end", [`gap-${gap}`]: gap }), className)}
      {...rest}
    />
  );
}
