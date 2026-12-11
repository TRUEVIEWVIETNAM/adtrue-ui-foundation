import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import { part } from "../utils/part";

/** Class that sets --series-color to chart token n (1–8) for SVG fills, legends and chart libraries. */
export const seriesClass = (n: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8) => `at-chart-series-${n}`;
export type ChartStatus = "success" | "warning" | "danger" | "info";
/** Class that sets --series-color to a status colour (--at-color-<status>-filled), for data that is a status. */
export const statusClass = (s: ChartStatus) => `at-chart-status-${s}`;
/** One legend item: a series colour (1–8), a status colour, or a heatmap level (0–4). */
export type ChartLegendItem = { label: ReactNode } & ({ series: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 } | { status: ChartStatus } | { level: 0 | 1 | 2 | 3 | 4 });

export interface ChartProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "type"> {
  /** heatmap: a grid of data-level cells; tiles: status squares. Children are ChartCells (no canvas). */
  type?: "heatmap" | "tiles";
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
export function Chart({ type, title, titleId, meta, summary, ratio, legend, legendLabel = "Chú thích", empty, titleProps, className, children, ...rest }: ChartProps) {
  return (
    <section className={cx("at-chart", type && `at-chart--${type}`, "at-card", className)} aria-labelledby={titleId} {...rest}>
      <header className="at-chart__header">
        <h2 className="at-chart__title" id={titleId} {...titleProps}>{title}</h2>
        {meta != null && <span className="at-chart__meta">{meta}</span>}
      </header>
      {empty != null ? (
        <div className="at-chart__empty at-empty">{empty}</div>
      ) : type ? (
        children
      ) : (
        <div className="at-chart__canvas" style={ratio ? ({ ["--at-chart-ratio" as string]: ratio } as CSSProperties) : undefined} role="img" aria-label={summary}>{children}</div>
      )}
      {legend && (
        <ul className="at-chart__legend" aria-label={legendLabel}>
          {legend.map((l, i) => (
            <li key={i} className={cx("at-chart__legend-item", "status" in l ? statusClass(l.status) : "series" in l ? seriesClass(l.series) : undefined)} data-level={"level" in l ? l.level : undefined}>
              <span className="at-chart__swatch" aria-hidden="true" />
              {l.label}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** The grid of a heatmap or tiles chart. Heatmap: set --at-chart-cols and aria-hidden, and add a table in an at-sr-only div. */
export const ChartCells = part("at-chart__cells", "div", "ChartCells");
export interface ChartCellProps extends HTMLAttributes<HTMLElement> {
  /** Tiles: the cell links to the item (renders <a>). */
  href?: string;
  /** Tiles without a link: render a <button type="button">. */
  as?: "span" | "a" | "button";
}
/** One cell: a <span data-level> in a heatmap; in tiles a link (href) or button (as="button") with a status class and an aria-label. */
export function ChartCell({ href, as, className, ...rest }: ChartCellProps) {
  const Tag = as ?? (href ? "a" : "span");
  return <Tag className={cx("at-chart__cell", className)} href={href} type={Tag === "button" ? "button" : undefined} {...rest} />;
}
