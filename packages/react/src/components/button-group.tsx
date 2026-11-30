import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name of the group (aria-label), required. */
  label: string;
}

/** Related buttons joined together (role="group"). */
export function ButtonGroup({ label, className, ...rest }: ButtonGroupProps) {
  return <div className={cx("at-btn-group", className)} role="group" aria-label={label} {...rest} />;
}
