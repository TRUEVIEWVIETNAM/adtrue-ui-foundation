"use client";
import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface SpoilerProps extends HTMLAttributes<HTMLDetailsElement> {
  /** Height shown before "Xem thêm", px. Default 120. */
  maxHeight?: number;
  showLabel?: string;
  /** Default "Thu gọn" (vi) / "Hide" (en). */
  hideLabel?: string;
}

/** Shows the start of long content with Show more / Hide (JS); without JS the content hides behind the summary. */
export function Spoiler({ maxHeight = 120, showLabel = "Xem thêm", hideLabel, className, children, ...rest }: SpoilerProps) {
  const ref = useBehavior<HTMLDetailsElement>();
  return (
    <details ref={ref} className={cx("at-spoiler", className)} data-at-spoiler="" data-max-height={maxHeight} data-hide-label={hideLabel} {...rest}>
      <summary className="at-spoiler__control">{showLabel}</summary>
      <div className="at-spoiler__content">{children}</div>
    </details>
  );
}
