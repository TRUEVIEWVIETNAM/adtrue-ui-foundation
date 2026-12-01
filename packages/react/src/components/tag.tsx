import type { HTMLAttributes, MouseEventHandler } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { toneClasses } from "../utils/tone";

export interface TagProps extends Omit<HTMLAttributes<HTMLSpanElement>, "color"> {
  /** light (default), filled, outline. */
  variant?: "light" | "filled" | "outline";
  /** Default gray. */
  color?: "primary" | "success" | "warning" | "danger" | "info" | "gray";
  /** aria-label of the remove button (e.g. "Bỏ Hà Nội"); omit for a read-only tag. */
  removeLabel?: string;
  onRemove?: MouseEventHandler<HTMLButtonElement>;
  /** Extra attributes for the label span. */
  labelProps?: HTMLAttributes<HTMLSpanElement>;
}
/** Removable label for active filters and selected values. */
export function Tag({ variant, color, removeLabel, onRemove, labelProps, className, children, ...rest }: TagProps) {
  return (
    <span className={cx("at-tag", toneClasses("at-tag", variant === "light" ? undefined : variant, color === "gray" ? undefined : color), className)} {...rest}>
      <span className="at-tag__label" {...labelProps}>{children}</span>
      {removeLabel && (
        <button className="at-tag__remove" type="button" aria-label={removeLabel} onClick={onRemove}>
          <Icon name="x" size={16} />
        </button>
      )}
    </span>
  );
}
