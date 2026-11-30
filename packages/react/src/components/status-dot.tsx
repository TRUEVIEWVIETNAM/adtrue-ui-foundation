import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";

export interface StatusDotProps extends HTMLAttributes<HTMLElement> {
  status: "success" | "warning" | "danger" | "info" | "neutral";
  as?: "span" | "li";
  /** Extra attributes for the text span. */
  textProps?: HTMLAttributes<HTMLSpanElement>;
}
/** An 8px dot with text: the default way to show status. The dot is decorative. */
export function StatusDot({ status, as = "span", textProps, className, children, ...rest }: StatusDotProps) {
  const Tag = as as "span";
  return (
    <Tag className={cx("at-status", `at-status--${status}`, className)} {...rest}>
      <span className="at-status__dot" aria-hidden="true" />
      <span className="at-status__text" {...textProps}>{children}</span>
    </Tag>
  );
}
