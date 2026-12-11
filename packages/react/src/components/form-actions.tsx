import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";

export interface FormActionsProps extends HTMLAttributes<HTMLDivElement> {
  /** Stays at the bottom of the screen (or of AppShellMain with fit) while a long form scrolls. */
  sticky?: boolean;
}
/** The row of buttons that ends a form, aligned to the end. Put the primary action last. */
export function FormActions({ sticky, className, ...rest }: FormActionsProps) {
  return <div className={cx("at-form-actions", sticky && "at-form-actions--sticky", className)} {...rest} />;
}
