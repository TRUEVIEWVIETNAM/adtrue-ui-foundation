// Shared by RadioCard and CheckboxCard (same markup, different root class and input type).
import type { FieldsetHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";
import { groupLock, inputLock, type LockProps } from "./lock";

export interface ChoiceCardProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "title" | "readOnly">, LockProps {
  title: ReactNode;
  /** One line that explains the option. */
  description?: ReactNode;
}

export function choiceCard(root: "at-radio-card" | "at-checkbox-card", type: "radio" | "checkbox") {
  // readOnly applies to a checkbox card; a radio card is made read-only by its group.
  return function Card({ title, description, readOnly, invalid, className, ...rest }: ChoiceCardProps) {
    return (
      <label className={cx(root, className)}>
        <input className={`${root}__input`} type={type} {...inputLock({ readOnly: readOnly && type === "checkbox", invalid })} {...rest} />
        <span className={`${root}__indicator`} aria-hidden="true" />
        <span className={`${root}__body`}>
          <span className={`${root}__title`}>{title}</span>
          {description != null && <span className={`${root}__description`}>{description}</span>}
        </span>
      </label>
    );
  };
}


export interface ChoiceCardGroupProps extends FieldsetHTMLAttributes<HTMLFieldSetElement>, LockProps {
  legend: ReactNode;
}
export function choiceCardGroup(root: "at-radio-card" | "at-checkbox-card") {
  // readOnly applies to a radio-card group (role="radiogroup"); checkbox cards take readOnly each.
  return function Group({ legend, readOnly, invalid, className, children, ...rest }: ChoiceCardGroupProps) {
    return (
      <fieldset className={cx(`${root}__group`, className)} {...groupLock({ readOnly: readOnly && root === "at-radio-card", invalid })} {...rest}>
        <legend className={`${root}__legend`}>{legend}</legend>
        {children}
      </fieldset>
    );
  };
}
