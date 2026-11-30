import type { LiHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

/** Events in time order (an <ol>). */
export const Timeline = part("at-timeline", "ol", "Timeline");
export const TimelineTitle = part("at-timeline__title", "p", "TimelineTitle");
export const TimelineTime = part("at-timeline__time", "time", "TimelineTime");

export interface TimelineItemProps extends LiHTMLAttributes<HTMLLIElement> {
  status?: "success" | "warning" | "danger" | "info";
}
/** One event: a status dot and a body (TimelineTitle + TimelineTime). */
export function TimelineItem({ status, className, children, ...rest }: TimelineItemProps) {
  return (
    <li className={cx("at-timeline__item", status && `at-timeline__item--${status}`, className)} {...rest}>
      <span className="at-timeline__dot" aria-hidden="true" />
      <div className="at-timeline__body">{children}</div>
    </li>
  );
}
