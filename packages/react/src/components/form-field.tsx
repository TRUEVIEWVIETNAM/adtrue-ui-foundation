import type { HTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  /** Shows a decorative asterisk; also set `required` on the control. */
  required?: boolean;
  /** Filled in by AI (at-field--ai): drop it once a person edits the value. Pair it with an AILabel in the label row. */
  ai?: boolean;
}

/** Label, control, hint and error together. Connect hint/error to the control with aria-describedby. */
export function FormField({ required, ai, className, ...rest }: FormFieldProps) {
  return <div className={cx("at-field", required && "at-field--required", ai && "at-field--ai", className)} {...rest} />;
}
export const FormFieldLabel = part("at-field__label", "label", "FormFieldLabel");
export const FormFieldControl = part("at-field__control", "div", "FormFieldControl");
export const FormFieldHint = part("at-field__hint", "p", "FormFieldHint");

/** Error message with the error icon; give it an id referenced by the control's aria-describedby. */
export function FormFieldError({ className, children, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cx("at-field__error", className)} {...rest}>
      <Icon name="alert-circle" size={16} />
      {children}
    </p>
  );
}
