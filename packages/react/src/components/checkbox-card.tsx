import type { FieldsetHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { choiceCard, choiceCardGroup } from "../utils/choice-card";
import type { LockProps } from "../utils/lock";

export interface CheckboxCardProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "title" | "readOnly">, LockProps {
  /** The option's name, shown in bold. */
  title: ReactNode;
  /** One line that explains the option. */
  description?: ReactNode;
}
export interface CheckboxCardGroupProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  /** Wrong value for the whole group (aria-invalid); read-only goes on each CheckboxCard. */
  invalid?: boolean;
  /** The question the cards answer. */
  legend: ReactNode;
}

/** An independent on/off option with a title and a description; the whole card is the label. Props go to the <input type="checkbox">. */
export const CheckboxCard: (props: CheckboxCardProps) => ReturnType<ReturnType<typeof choiceCard>> = choiceCard("at-checkbox-card", "checkbox");
/** <fieldset> with a <legend> laying CheckboxCards out in a responsive grid. */
export const CheckboxCardGroup: (props: CheckboxCardGroupProps) => ReturnType<ReturnType<typeof choiceCardGroup>> = choiceCardGroup("at-checkbox-card");
