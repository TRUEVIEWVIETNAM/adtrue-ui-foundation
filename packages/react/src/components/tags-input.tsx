"use client";
import type { InputHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface TagsInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size" | "value" | "defaultValue"> {
  /** Height xs–xl: 28 / 32 / 36 / 44 / 52px. */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Initial tags. The form receives them comma-joined ("Hà Nội, Đà Nẵng"). */
  defaultValue?: string[];
  /** Called with the tags after one is added or removed. */
  onValueChange?: (tags: string[]) => void;
  /** Busy: aria-busy="true" shows a spinner at the end of the box (e.g. while tags are checked). */
  loading?: boolean;
}

/** Free-form tags: Enter or comma adds one (JS); submits a comma-separated string. Pair with a <label for>. */
export function TagsInput({ size, defaultValue = [], onValueChange, loading, className, ...rest }: TagsInputProps) {
  const ref = useBehavior<HTMLDivElement>({ onChange: (v) => onValueChange?.(v as string[]) });
  return (
    <div ref={ref} className={cx("at-tags-input", size && size !== "md" && `at-tags-input--${size}`)} data-at-tags-input="" aria-busy={loading ? true : undefined}>
      <input className={cx("at-input", size && size !== "md" && `at-input--${size}`, "at-tags-input__source", className)} defaultValue={defaultValue.join(", ")} {...rest} />
    </div>
  );
}
