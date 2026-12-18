"use client";
import type { ReactNode } from "react";
import { useBehavior } from "../utils/use-behavior";

/** "+N sự kiện" of an EventCalendar day: a details popover (closes on outside click / Esc with JS). */
export function EventCalendarMore({ count, date, heading, children }: { count: number; date: string; heading: string; children: ReactNode }) {
  const ref = useBehavior<HTMLDetailsElement>();
  return (
    <details ref={ref} className="at-popover at-event-calendar__more" data-at-popover="">
      <summary className="at-popover__trigger at-event-calendar__more-trigger" aria-haspopup="dialog">
        +{count} sự kiện<span className="at-sr-only"> ngày {date}</span>
      </summary>
      <div className="at-popover__content" role="dialog" aria-label={`Sự kiện ngày ${date}`}>
        <p className="at-popover__title">{heading}</p>
        <ul className="at-event-calendar__events">{children}</ul>
      </div>
    </details>
  );
}
