import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { addMonths, monthWeeks } from "../utils/month-weeks";
import { EventCalendarMore } from "./event-calendar-more";

export interface CalendarEvent {
  id: string;
  title: string;
  /** "YYYY-MM-DD". */
  start: string;
  /** Last day ("YYYY-MM-DD"), for an event over several days. */
  end?: string;
  /** Detail page of the campaign. */
  href: string;
  /** Category color 1..8 (the Swatch colors). */
  color?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
}

export interface EventCalendarLabels {
  prev?: string;
  next?: string;
  today?: string;
  /** Shown when the month has no event. */
  empty?: string;
}

export interface EventCalendarProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** "YYYY-MM". */
  month: string;
  events: CalendarEvent[];
  /** "YYYY-MM-DD": gets aria-current="date"; also the month of the "Hôm nay" link. */
  today?: string;
  /** Events listed in a day before "+N sự kiện" (default 3). */
  maxPerDay?: number;
  labels?: EventCalendarLabels;
  /** Navigation becomes buttons calling this; without it they are ?month= links. */
  onMonthChange?: (month: string) => void;
  /** Id of the month title (default "ec-<month>"). */
  titleId?: string;
  /** Extra content in the header after the navigation (e.g. a filter). */
  actions?: ReactNode;
  /** Extra attributes for each event link (data attributes, target…). */
  eventProps?: (e: CalendarEvent) => AnchorHTMLAttributes<HTMLAnchorElement> & Record<`data-${string}`, string>;
}

const WEEKDAYS = [
  ["T2", "Thứ Hai"],
  ["T3", "Thứ Ba"],
  ["T4", "Thứ Tư"],
  ["T5", "Thứ Năm"],
  ["T6", "Thứ Sáu"],
  ["T7", "Thứ Bảy"],
  ["CN", "Chủ nhật"],
] as const;

const dmy = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;

type EventAttrs = EventCalendarProps["eventProps"];
function EventLink({ e, attrs }: { e: CalendarEvent; attrs: EventAttrs }) {
  return (
    <li>
      <a {...attrs?.(e)} className="at-event-calendar__event" href={e.href} data-color={e.color} title={e.title}>
        {e.title}
      </a>
    </li>
  );
}

/** A month of campaigns, Monday first (spec 2026-12-18-components-3d-design.md §1). Server-safe without onMonthChange. */
export function EventCalendar({ month, events, today, maxPerDay = 3, labels = {}, onMonthChange, titleId, actions, eventProps, className, ...rest }: EventCalendarProps) {
  // No useId: the component stays server-safe. Give titleId when two calendars of the same month share a page.
  const tid = titleId ?? `ec-${month}`;
  const { prev = "Tháng trước", next = "Tháng sau", today: todayLabel = "Hôm nay", empty = "Chưa có chiến dịch trong tháng này" } = labels;
  const [y, m] = month.split("-").map(Number);
  const weeks = monthWeeks(month);
  const sorted = [...events].sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
  const on = (d: string) => sorted.filter((e) => e.start <= d && d <= (e.end ?? e.start));
  const inMonth = sorted.some((e) => e.start.slice(0, 7) <= month && month <= (e.end ?? e.start).slice(0, 7));
  const nav = (to: string, label: string, content: ReactNode, icon: boolean) => {
    const cls = icon ? "at-icon-btn" : "at-btn at-btn--sm";
    return onMonthChange ? (
      <button className={cls} type="button" aria-label={icon ? label : undefined} onClick={() => onMonthChange(to)}>
        {content}
      </button>
    ) : (
      <a className={cls} href={`?month=${to}`} aria-label={icon ? label : undefined}>
        {content}
      </a>
    );
  };
  return (
    <section className={cx("at-event-calendar", className)} aria-labelledby={tid} {...rest}>
      <header className="at-event-calendar__header">
        <h2 className="at-event-calendar__title" id={tid}>
          Tháng {m}, {y}
        </h2>
        <nav className="at-event-calendar__nav" aria-label="Chọn tháng">
          {nav(addMonths(month, -1), prev, <Icon name="chevron-left" size={20} />, true)}
          {today && nav(today.slice(0, 7), todayLabel, todayLabel, false)}
          {nav(addMonths(month, 1), next, <Icon name="chevron-right" size={20} />, true)}
        </nav>
        {actions}
      </header>
      <table className="at-event-calendar__grid">
        <caption className="at-sr-only">Lịch chiến dịch tháng {m}, {y}</caption>
        <thead>
          <tr>
            {WEEKDAYS.map(([short, full]) => (
              <th key={short} scope="col">
                <abbr title={full}>{short}</abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((d, i) => {
                const list = on(d);
                const extra = list.length - maxPerDay;
                return (
                  <td key={d} data-outside={d.slice(0, 7) !== month ? "" : undefined} aria-current={d === today ? "date" : undefined}>
                    <time className="at-event-calendar__date" dateTime={d}>
                      {Number(d.slice(8, 10))}
                    </time>
                    <span className="at-event-calendar__day-label">
                      {WEEKDAYS[i][1]}, {dmy(d)}
                    </span>
                    {list.length > 0 && (
                      <ul className="at-event-calendar__events">
                        {list.slice(0, maxPerDay).map((e) => (
                          <EventLink key={e.id} e={e} attrs={eventProps} />
                        ))}
                      </ul>
                    )}
                    {extra > 0 && (
                      <EventCalendarMore count={extra} date={dmy(d)} heading={`${WEEKDAYS[i][1]}, ${dmy(d)}`}>
                        {list.map((e) => (
                          <EventLink key={e.id} e={e} attrs={eventProps} />
                        ))}
                      </EventCalendarMore>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {!inMonth && (
        <div className="at-empty at-event-calendar__empty">
          <Icon name="calendar-event" size={40} />
          <p className="at-empty__title">{empty}</p>
        </div>
      )}
    </section>
  );
}
