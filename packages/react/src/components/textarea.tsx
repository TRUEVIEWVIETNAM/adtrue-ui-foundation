import type { TextareaHTMLAttributes } from "react";
import { cx } from "../utils/cx";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

/** Multi-line input, vertically resizable. */
export function Textarea({ invalid, className, ...rest }: TextareaProps) {
  return <textarea className={cx("at-textarea", className)} aria-invalid={invalid ? true : undefined} {...rest} />;
}
