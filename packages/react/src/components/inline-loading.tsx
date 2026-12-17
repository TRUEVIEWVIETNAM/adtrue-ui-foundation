import type { HTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";

export interface InlineLoadingProps extends HTMLAttributes<HTMLSpanElement> {
  status: "loading" | "success" | "error";
  /** Props for the text span (at-inline-loading__text). */
  textProps?: HTMLAttributes<HTMLSpanElement> & Record<`data-${string}`, string>;
}

/** The progress of one small action, next to it (spec 2026-12-17-missing-components-design.md §4.3). */
export function InlineLoading({ status, textProps, className, children, ...rest }: InlineLoadingProps) {
  return (
    <span className={cx("at-inline-loading", className)} role="status" data-state={status} {...rest}>
      {status === "loading" ? (
        <span className="at-spinner at-spinner--sm at-inline-loading__indicator" aria-hidden="true" />
      ) : (
        <Icon name={status === "success" ? "check" : "alert-circle"} size={16} className="at-inline-loading__indicator" />
      )}
      <span {...textProps} className={cx("at-inline-loading__text", textProps?.className)}>{children}</span>
    </span>
  );
}
