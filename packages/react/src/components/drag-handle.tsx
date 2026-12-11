import type { ButtonHTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";

export interface DragHandleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  /** Accessible name that names the row, e.g. "Kéo để đổi thứ tự: Khuyến mãi Tết". */
  label: string;
}
/**
 * Grip button to reorder rows. Your drag script sets data-dragging / data-drop-target + data-drop="before|after|inside"
 * on the rows; keep another way to reorder (weights, Up / Down buttons).
 */
export function DragHandle({ label, className, ...rest }: DragHandleProps) {
  return (
    <button className={cx("at-drag-handle", className)} type="button" aria-label={label} {...rest}>
      <Icon name="grip-vertical" size={16} />
    </button>
  );
}
