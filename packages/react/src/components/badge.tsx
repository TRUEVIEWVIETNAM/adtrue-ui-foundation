import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { toneClasses } from "../utils/tone";
import type { ToneColor } from "./button";

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, "color"> {
  /** light (default, tinted), filled (stands out: errors, counts), outline, dot. */
  variant?: "light" | "filled" | "outline" | "dot";
  /** Default gray. */
  color?: ToneColor;
  size?: "sm" | "md" | "lg";
}
/** Pill label for status or category (Mantine-style): light by default, filled only when it must stand out. */
export function Badge({ variant, color, size, className, ...rest }: BadgeProps) {
  return <span className={cx("at-badge", toneClasses("at-badge", variant === "light" ? undefined : variant, color === "gray" ? undefined : color, size), className)} {...rest} />;
}
