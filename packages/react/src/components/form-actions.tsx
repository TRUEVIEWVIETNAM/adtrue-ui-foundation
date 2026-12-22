import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";

export interface FormActionsProps extends HTMLAttributes<HTMLDivElement> {
  /** Stays at the bottom of the screen (or of AppShellMain with fit) while a long form scrolls. */
  sticky?: boolean;
  /** Looks like a card: for a long form made of several cards on the page background. */
  card?: boolean;
}
/** The row of buttons that ends a form, aligned to the end. Put the primary action last. */
export function FormActions({ sticky, card, className, ...rest }: FormActionsProps) {
  return <div className={cx("at-form-actions", sticky && "at-form-actions--sticky", card && "at-form-actions--card", className)} {...rest} />;
}
