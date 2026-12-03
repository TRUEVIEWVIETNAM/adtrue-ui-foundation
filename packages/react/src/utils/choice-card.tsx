// Shared by RadioCard and CheckboxCard (same markup, different root class and input type).
import type { FieldsetHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";

export interface ChoiceCardProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "title"> {
  title: ReactNode;
  /** One line that explains the option. */
  description?: ReactNode;
}

export function choiceCard(root: "at-radio-card" | "at-checkbox-card", type: "radio" | "checkbox") {
  return function Card({ title, description, className, ...rest }: ChoiceCardProps) {
    return (
      <label className={cx(root, className)}>
        <input className={`${root}__input`} type={type} {...rest} />
        <span className={`${root}__indicator`} aria-hidden="true" />
        <span className={`${root}__body`}>
          <span className={`${root}__title`}>{title}</span>
          {description != null && <span className={`${root}__description`}>{description}</span>}
        </span>
      </label>
    );
  };
}


export interface ChoiceCardGroupProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  legend: ReactNode;
}
export function choiceCardGroup(root: "at-radio-card" | "at-checkbox-card") {
  return function Group({ legend, className, children, ...rest }: ChoiceCardGroupProps) {
    return (
      <fieldset className={cx(`${root}__group`, className)} {...rest}>
        <legend className={`${root}__legend`}>{legend}</legend>
        {children}
      </fieldset>
    );
  };
}
