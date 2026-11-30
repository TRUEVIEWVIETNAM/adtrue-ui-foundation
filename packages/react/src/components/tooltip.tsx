"use client";
import { cloneElement, isValidElement, type HTMLAttributes, type ReactElement, type ReactNode } from "react";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface TooltipProps extends Omit<HTMLAttributes<HTMLSpanElement>, "content"> {
  /** The hint text. */
  content: ReactNode;
  /** Id of the tooltip; the trigger gets aria-describedby pointing to it. */
  id: string;
  /** The trigger element (usually an IconButton). */
  children: ReactElement;
}
/** A short hint on hover or focus (CSS); JS adds a 500ms hover delay and Esc. */
export function Tooltip({ content, id, children, className, ...rest }: TooltipProps) {
  const ref = useBehavior<HTMLSpanElement>();
  return (
    <span ref={ref} className={cx("at-tooltip", className)} data-at-tooltip="" {...rest}>
      {isValidElement(children) ? cloneElement(children as ReactElement<{ "aria-describedby"?: string }>, { "aria-describedby": id }) : children}
      <span className="at-tooltip__content" role="tooltip" id={id}>
        {content}
      </span>
    </span>
  );
}
