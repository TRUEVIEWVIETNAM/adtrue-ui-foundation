"use client";
import type { HTMLAttributes, ReactNode, TableHTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { mods, part } from "../utils/part";
import { useBehavior } from "../utils/use-behavior";
import { Checkbox } from "./checkbox";

export interface DataTableProps extends HTMLAttributes<HTMLDivElement> {
  /** Selected row ids (tr id or data-id) whenever the selection changes. */
  onSelectionChange?: (ids: string[]) => void;
  /**
   * Sort in the parent: header clicks report { column, direction } and the rows are NOT reordered in the DOM.
   * Use it whenever rows come from React state (otherwise the DOM sort reorders nodes React owns).
   */
  onSortChange?: (sort: { column: string; direction: "ascending" | "descending" }) => void;
  /**
   * Sort the rows on the page when a header is clicked (data-at-sort="client"). Only when every row is rendered
   * (no pagination) and React does not own the rows; otherwise headers follow their sortHref (the default).
   */
  clientSort?: boolean;
}
/** Wrapper with sort, row selection, bulk bar and column toggles (@adtrue/js "table"). */
export function DataTable({ onSelectionChange, onSortChange, clientSort, className, ...rest }: DataTableProps) {
  const ref = useBehavior<HTMLDivElement>({ onChange: (v) => onSelectionChange?.(v as string[]), onSort: (s) => onSortChange?.(s) });
  return <div ref={ref} className={cx("at-table-wrap", className)} data-at-table="" data-at-sort={onSortChange ? "external" : clientSort ? "client" : undefined} {...rest} />;
}

export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  compact?: boolean;
  /** Keep the table layout on phones (scrolls) instead of stacking rows into cards. */
  noStack?: boolean;
  /** Header row stays at the top while the table scrolls. */
  stickyHeader?: boolean;
  /** First column (and the select column before it) stays while the table scrolls sideways (768px and up). */
  stickyFirstCol?: boolean;
  /** Last column (usually the actions column) stays at the right edge while the table scrolls sideways (768px and up). */
  stickyLastCol?: boolean;
}
/** 14px data table; rows become labelled cards under 768px (cells need `label`). */
export function Table({ compact, noStack, stickyHeader, stickyFirstCol, stickyLastCol, className, ...rest }: TableProps) {
  return <table className={cx("at-table", mods("at-table", { compact, "no-stack": noStack, "sticky-header": stickyHeader, "sticky-first-col": stickyFirstCol, "sticky-last-col": stickyLastCol }), className)} {...rest} />;
}
export const TableCaption = part("", "caption", "TableCaption");
export const TableHead = part("", "thead", "TableHead");
export const TableBody = part("", "tbody", "TableBody");
export const TableRow = part("", "tr", "TableRow");
export const TableToolbar = part("at-table__toolbar", "div", "TableToolbar");
export const TableBulkCount = part("at-table__bulk-count", "span", "TableBulkCount");

/** Bulk-action bar; hidden until rows are selected (needs JS). */
export function TableBulk({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("at-table__bulk", className)} hidden data-at-js-only="" {...rest} />;
}

/** Column visibility toggles (fieldset). */
export function TableColumns({ legend, className, children, ...rest }: HTMLAttributes<HTMLFieldSetElement> & { legend: string }) {
  return (
    <fieldset className={cx("at-table__columns", className)} {...rest}>
      <legend className="at-sr-only">{legend}</legend>
      {children}
    </fieldset>
  );
}
/** Shows/hides cells with data-col={column}. */
export function TableColumnToggle({ column, label, defaultChecked = true }: { column: string; label: ReactNode; defaultChecked?: boolean }) {
  return <Checkbox label={label} defaultChecked={defaultChecked} data-at-col-toggle={column} />;
}

/** empty: the one cell of an empty table's row (give it colSpan = the number of columns; it needs no label). */
type Kind = "num" | "select" | "actions" | "empty";
const kindClass = (k?: Kind) => (k ? `at-table__${k}` : undefined);

export interface TableHeaderCellProps extends ThHTMLAttributes<HTMLTableCellElement> {
  /** Column key: data-col for sorting / column toggles. */
  column?: string;
  /** Sortable column: aria-sort value. */
  sort?: "none" | "ascending" | "descending";
  /** Server sort link used without JS (e.g. "?sort=name"). */
  sortHref?: string;
  kind?: Kind;
}
export function TableHeaderCell({ column, sort, sortHref, kind, scope = "col", className, children, ...rest }: TableHeaderCellProps) {
  return (
    <th scope={scope} className={cx(kindClass(kind), className) || undefined} data-col={column} aria-sort={sort} {...rest}>
      {sortHref ? (
        <a className="at-table__sort" href={sortHref}>
          {children}
          <Icon name="filter" size={16} />
        </a>
      ) : (
        children
      )}
    </th>
  );
}

export interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  /** Label shown before the value when rows stack into cards (data-label). */
  label?: string;
  column?: string;
  sortValue?: string | number;
  kind?: Kind;
  /** Colours a figure (with kind="num"); keep its sign or a header that says what the colour means. */
  tone?: "success" | "warning" | "danger";
}
export function TableCell({ label, column, sortValue, kind, tone, className, ...rest }: TableCellProps) {
  return <td className={cx(kindClass(kind), tone && `at-table__num--${tone}`, className) || undefined} data-label={label} data-col={column} data-sort-value={sortValue} {...rest} />;
}

/** Header checkbox that selects every row. */
export function TableSelectAll({ label }: { label: string }) {
  return <Checkbox aria-label={label} data-at-select-all="" />;
}
/** Row checkbox. */
export function TableSelectRow({ label }: { label: string }) {
  return <Checkbox aria-label={label} data-at-select-row="" />;
}
export const TableSub = part("at-table__sub", "span", "TableSub");
