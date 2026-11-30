import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";

export interface StepperProps extends HTMLAttributes<HTMLOListElement> {
  "aria-label": string;
  steps: ReactNode[];
  /** Index of the current step; earlier steps are complete. */
  current: number;
}
/** Steps of a process; horizontal on desktop, vertical on phones. */
export function Stepper({ steps, current, className, ...rest }: StepperProps) {
  return (
    <ol className={cx("at-stepper", className)} {...rest}>
      {steps.map((s, i) => (
        <li key={i} className="at-stepper__step" data-state={i < current ? "complete" : i === current ? "current" : "upcoming"} aria-current={i === current ? "step" : undefined}>
          <span className="at-stepper__marker" aria-hidden="true">{i < current ? <Icon name="check" size={16} /> : i + 1}</span>
          <span className="at-stepper__label">{s}</span>
        </li>
      ))}
    </ol>
  );
}
