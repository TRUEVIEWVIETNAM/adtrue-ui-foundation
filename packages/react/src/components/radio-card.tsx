import type { FieldsetHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { choiceCard, choiceCardGroup } from "../utils/choice-card";
import type { LockProps } from "../utils/lock";

export interface RadioCardProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "title" | "readOnly"> {
  /** Wrong value on this option (aria-invalid); usually set invalid on the RadioCardGroup instead. */
  invalid?: boolean;
  /** The option's name, shown in bold. */
  title: ReactNode;
  /** One line that explains the option. */
  description?: ReactNode;
}
/** readOnly makes the group role="radiogroup" aria-readonly="true" (a radio cannot carry aria-readonly). */
export interface RadioCardGroupProps extends FieldsetHTMLAttributes<HTMLFieldSetElement>, LockProps {
  /** The question the cards answer. */
  legend: ReactNode;
}

/** One option of a choice with a title and a description; the whole card is the label. Props go to the <input type="radio">. */
export const RadioCard: (props: RadioCardProps) => ReturnType<ReturnType<typeof choiceCard>> = choiceCard("at-radio-card", "radio");
/** <fieldset> with a <legend> laying RadioCards out in a responsive grid. */
export const RadioCardGroup: (props: RadioCardGroupProps) => ReturnType<ReturnType<typeof choiceCardGroup>> = choiceCardGroup("at-radio-card");
