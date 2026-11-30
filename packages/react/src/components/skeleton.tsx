import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";

export interface SkeletonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Name of the loading region (aria-label). */
  label: string;
}
/** Loading region: role="region" aria-busy with a name. */
export function SkeletonGroup({ label, className, ...rest }: SkeletonGroupProps) {
  return <div className={cx("at-skeleton-group", className)} role="region" aria-busy="true" aria-label={label} {...rest} />;
}

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "text" | "circle" | "block";
}
/** A grey placeholder block (decorative). */
export function Skeleton({ variant, className, ...rest }: SkeletonProps) {
  return <span className={cx("at-skeleton", variant && `at-skeleton--${variant}`, className)} aria-hidden="true" {...rest} />;
}
