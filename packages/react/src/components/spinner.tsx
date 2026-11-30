import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: "sm" | "md" | "lg";
  /** Text for screen readers. */
  label?: string;
}
/** A rotating ring while loading; slow fade under reduced motion. */
export function Spinner({ size, label = "Đang tải", className, ...rest }: SpinnerProps) {
  return (
    <span className={cx("at-spinner", size && size !== "md" && `at-spinner--${size}`, className)} role="status" {...rest}>
      <span className="at-sr-only">{label}</span>
    </span>
  );
}
