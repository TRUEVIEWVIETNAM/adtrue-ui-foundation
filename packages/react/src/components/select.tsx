import type { ControlSize } from "./button";
import type { SelectHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { mods } from "../utils/part";

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  /** xs–xl: 28 / 32 / 36 / 44 / 52px. */
  size?: ControlSize;
  invalid?: boolean;
}

/** The browser's native select with a theme-coloured arrow. Props go to the <select>. */
export function Select({ size, invalid, className, ...rest }: SelectProps) {
  return (
    <div className={cx("at-select", mods("at-select", { [size ?? ""]: size && size !== "md" }), className)}>
      <select className="at-select__control" aria-invalid={invalid ? true : undefined} {...rest} />
    </div>
  );
}
