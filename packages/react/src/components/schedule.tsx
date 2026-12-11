import type { CSSProperties, HTMLAttributes, LiHTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";

const hm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export interface ScheduleProps extends HTMLAttributes<HTMLDivElement> {
  /** Tick line every hour (1) or every 3 hours (3). */
  ticks?: 1 | 3;
  /** Hours between labels on the scale (default 3). */
  scaleStep?: number;
  /** Name of the scroll region (aria-label), e.g. "Lịch phát hôm nay". */
  label: string;
}
/** A 24-hour playback timeline: ScheduleLane children, an hour scale on top. Scrolls sideways on narrow screens. */
export function Schedule({ ticks, scaleStep = 3, label, className, children, ...rest }: ScheduleProps) {
  const hours = Array.from({ length: Math.ceil(24 / scaleStep) }, (_, i) => i * scaleStep);
  return (
    <div className={cx("at-schedule", className)} data-ticks={ticks} role="region" aria-label={label} tabIndex={0} {...rest}>
      <div className="at-schedule__scale" aria-hidden="true">
        {hours.map((h) => (
          <span key={h} className="at-schedule__hour" style={{ "--at-start": h * 60 } as CSSProperties}>{hm(h * 60)}</span>
        ))}
      </div>
      {children}
    </div>
  );
}

export interface ScheduleLaneProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  /** Id of the label; the track is aria-labelledby it. */
  labelId: string;
}
/** One lane: its label and a track (a list) of ScheduleBlock. */
export function ScheduleLane({ label, labelId, className, children, ...rest }: ScheduleLaneProps) {
  return (
    <div className={cx("at-schedule__lane", className)} {...rest}>
      <span className="at-schedule__label" id={labelId}>{label}</span>
      <ul className="at-schedule__track" aria-labelledby={labelId}>{children}</ul>
    </div>
  );
}

export interface ScheduleBlockProps extends Omit<LiHTMLAttributes<HTMLLIElement>, "children"> {
  /** Minutes from midnight, 0–1440. */
  start: number;
  end: number;
  /** Chart colour 1–8 (default 1). */
  series?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  /** pending: hatched; default: outlined (the screen's default content); gap: nothing plays. */
  variant?: "pending" | "default" | "gap";
  /** What plays; the time ("08:00–12:00") is printed before it. */
  children?: ReactNode;
}
export function ScheduleBlock({ start, end, series, variant, className, style, children, ...rest }: ScheduleBlockProps) {
  return (
    <li
      className={cx("at-schedule__block", variant && `at-schedule__block--${variant}`, className)}
      data-series={series}
      style={{ "--at-start": start, "--at-end": end, ...style } as CSSProperties}
      {...rest}
    >
      <span className="at-schedule__time">{`${hm(start)}–${hm(end)}`}</span>
      <span className="at-schedule__name">{children}</span>
    </li>
  );
}
