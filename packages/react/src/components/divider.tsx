import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";

export interface DividerProps extends HTMLAttributes<HTMLElement> {
  /** Vertical separator between inline items (role="separator"). */
  vertical?: boolean;
  /** Text in the middle of the line, e.g. "hoặc". */
  label?: ReactNode;
}

/** A 1px line that separates groups of content. */
export function Divider({ vertical, label, className, ...rest }: DividerProps) {
  if (label != null) {
    return (
      <div className={cx("at-divider__label", className)} {...rest}>
        {label}
      </div>
    );
  }
  if (vertical) {
    return <span className={cx("at-divider", "at-divider--vertical", className)} role="separator" aria-orientation="vertical" {...rest} />;
  }
  return <hr className={cx("at-divider", className)} {...rest} />;
}
