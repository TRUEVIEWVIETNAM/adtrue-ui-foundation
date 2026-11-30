import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  status?: "neutral" | "success" | "warning" | "danger" | "info";
}
/** Small pill label for status or category; never solid-filled. */
export function Badge({ status, className, ...rest }: BadgeProps) {
  return <span className={cx("at-badge", status && `at-badge--${status}`, className)} {...rest} />;
}
