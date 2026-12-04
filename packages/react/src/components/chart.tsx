import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";

/** Class that sets --series-color to chart token n (1–8) for SVG fills, legends and chart libraries. */
export const seriesClass = (n: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8) => `at-chart-series-${n}`;
export type ChartStatus = "success" | "warning" | "danger" | "info";
/** Class that sets --series-color to a status colour (--at-color-<status>-filled), for data that is a status. */
export const statusClass = (s: ChartStatus) => `at-chart-status-${s}`;
/** One legend item: a series colour (1–8) or a status colour. */
export type ChartLegendItem = { label: ReactNode } & ({ series: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 } | { status: ChartStatus });

export interface ChartProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  /** Id of the title (aria-labelledby). */
  titleId: string;
  meta?: ReactNode;
  /** Text summary of what the chart shows (aria-label of the canvas). */
  summary?: string;
  /** Canvas aspect ratio, e.g. "3 / 1" (sets --at-chart-ratio; default 16 / 9). */
  ratio?: string;
  legend?: ChartLegendItem[];
  legendLabel?: string;
  /** Shown instead of the canvas when there is no data. */
  empty?: ReactNode;
  titleProps?: HTMLAttributes<HTMLHeadingElement>;
}
/** Frame for charts (a card): title, canvas (children, e.g. SVG), legend, empty state. */
export function Chart({ title, titleId, meta, summary, ratio, legend, legendLabel = "Chú thích", empty, titleProps, className, children, ...rest }: ChartProps) {
  return (
    <section className={cx("at-chart", "at-card", className)} aria-labelledby={titleId} {...rest}>
      <header className="at-chart__header">
        <h2 className="at-chart__title" id={titleId} {...titleProps}>{title}</h2>
        {meta != null && <span className="at-chart__meta">{meta}</span>}
      </header>
      {empty != null ? (
        <div className="at-chart__empty at-empty">{empty}</div>
      ) : (
        <div className="at-chart__canvas" style={ratio ? ({ ["--at-chart-ratio" as string]: ratio } as CSSProperties) : undefined} role="img" aria-label={summary}>{children}</div>
      )}
      {legend && (
        <ul className="at-chart__legend" aria-label={legendLabel}>
          {legend.map((l, i) => (
            <li key={i} className={cx("at-chart__legend-item", "status" in l ? statusClass(l.status) : seriesClass(l.series))}>
              <span className="at-chart__swatch" aria-hidden="true" />
              {l.label}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
