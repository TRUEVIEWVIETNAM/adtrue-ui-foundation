import type { HTMLAttributes, MouseEventHandler } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  /** aria-label of the remove button (e.g. "Bỏ Hà Nội"); omit for a read-only tag. */
  removeLabel?: string;
  onRemove?: MouseEventHandler<HTMLButtonElement>;
  /** Extra attributes for the label span. */
  labelProps?: HTMLAttributes<HTMLSpanElement>;
}
/** Removable label for active filters and selected values. */
export function Tag({ removeLabel, onRemove, labelProps, className, children, ...rest }: TagProps) {
  return (
    <span className={cx("at-tag", className)} {...rest}>
      <span className="at-tag__label" {...labelProps}>{children}</span>
      {removeLabel && (
        <button className="at-tag__remove" type="button" aria-label={removeLabel} onClick={onRemove}>
          <Icon name="close" size={16} />
        </button>
      )}
    </span>
  );
}
