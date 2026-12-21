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
  /** A row's detail (TableExpandCell + TableDetailRow) opened or closed. */
  onExpand?: (e: { row: string; expanded: boolean }) => void;
  /** Remember hidden columns and dragged widths in localStorage under "at-table:<key>". */
  persist?: string;
  /** Hidden columns or widths changed (toggle, drag, reset). */
  onColumnsChange?: (e: { hidden: string[]; widths: Record<string, number> }) => void;
}
/** Wrapper with sort, row selection, bulk bar and column toggles (@adtrue/js "table"). */
export function DataTable({ onSelectionChange, onSortChange, onExpand, onColumnsChange, persist, clientSort, className, ...rest }: DataTableProps) {
  const ref = useBehavior<HTMLDivElement>({ onChange: (v) => onSelectionChange?.(v as string[]), onSort: (s) => onSortChange?.(s), onExpand: (d) => onExpand?.(d), onColumnsChange: (d) => onColumnsChange?.(d) });
  return <div ref={ref} className={cx("at-table-wrap", className)} data-at-table="" data-at-persist={persist} data-at-sort={onSortChange ? "external" : clientSort ? "client" : undefined} {...rest} />;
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
  /** Columns (th with column) get a drag handle; widths can be remembered with DataTable persist. */
  resizable?: boolean;
  /** Pick one row: each row starts with a TableChoiceCell (Carbon structured list). */
  choice?: boolean;
}
/** 14px data table; rows become labelled cards under 768px (cells need `label`). */
export function Table({ compact, noStack, stickyHeader, stickyFirstCol, stickyLastCol, resizable, choice, className, ...rest }: TableProps) {
  return <table className={cx("at-table", mods("at-table", { compact, "no-stack": noStack, "sticky-header": stickyHeader, "sticky-first-col": stickyFirstCol, "sticky-last-col": stickyLastCol, resizable, choice }), className)} {...rest} />;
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
export function TableColumnToggle({ column, label, defaultChecked = true, required }: { column: string; label: ReactNode; defaultChecked?: boolean; required?: boolean }) {
  return <Checkbox label={label} defaultChecked={required || defaultChecked} disabled={required} data-at-col-toggle={column} />;
}
/** Button that shows every column again and forgets dragged widths and saved settings (data-at-col-reset). */
export function TableColumnsReset({ label }: { label: ReactNode }) {
  return (
    <button className="at-btn at-btn--subtle at-btn--sm" type="button" data-at-col-reset="">
      {label}
    </button>
  );
}

/** empty: the one cell of an empty table's row (give it colSpan = the number of columns; it needs no label). */
type Kind = "num" | "select" | "actions" | "empty" | "choice";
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
/** Total row footer (tfoot.at-table__summary): computed by the server; its first cell is <th scope="row">. */
export const TableSummary = part("at-table__summary", "tfoot", "TableSummary");

export interface TableExpandCellProps {
  /** Id of the TableDetailRow it opens. */
  controls: string;
  /** Button name, e.g. "Lịch phát của Khuyến mãi Tết". */
  label: string;
  /** Detail open at first render (aria-expanded="true"). */
  defaultExpanded?: boolean;
  /** Label of the cell when rows stack into cards (default "Chi tiết"). */
  cellLabel?: string;
}
/** Cell with the chevron that opens the row's detail (needs JS; without it every detail row shows). */
export function TableExpandCell({ controls, label, defaultExpanded, cellLabel = "Chi tiết" }: TableExpandCellProps) {
  return (
    <td data-label={cellLabel}>
      <button className="at-table__expand" type="button" aria-expanded={defaultExpanded ? "true" : "false"} aria-controls={controls} aria-label={label} data-at-js-only="" hidden>
        <Icon name="chevron-right" size={16} />
      </button>
    </td>
  );
}
export interface TableDetailRowProps extends HTMLAttributes<HTMLTableRowElement> {
  id: string;
  /** Id of the row it details (data-detail-for); place it right after that row. */
  for: string;
  /** Number of columns of the table. */
  colSpan: number;
}
/** Detail row of an expandable row: one cell spanning every column. */
export function TableDetailRow({ id, for: rowId, colSpan, className, children, ...rest }: TableDetailRowProps) {
  return (
    <tr className={cx("at-table__detail", className)} id={id} data-detail-for={rowId} {...rest}>
      <td colSpan={colSpan}>{children}</td>
    </tr>
  );
}

export interface TableChoiceCellProps {
  /** Radio group name (one per table). */
  name: string;
  value: string;
  /** Names the row for screen readers, e.g. "Tiêu chuẩn". */
  label: string;
  defaultChecked?: boolean;
  checked?: boolean;
  onChange?: (value: string) => void;
  /** Label shown when rows stack into cards (default "Chọn"). */
  cellLabel?: string;
}
/** First cell of a choice table row: a radio whose label covers the row (spec 2026-12-18-components-3d-design.md §3). */
export function TableChoiceCell({ name, value, label, defaultChecked, checked, onChange, cellLabel = "Chọn" }: TableChoiceCellProps) {
  return (
    <td className="at-table__choice" data-label={cellLabel}>
      <label className="at-radio">
        <input className="at-radio__input" type="radio" name={name} value={value} aria-label={label} defaultChecked={defaultChecked} checked={checked} onChange={onChange ? (e) => e.target.checked && onChange(value) : undefined} />
        <span className="at-radio__box" />
      </label>
    </td>
  );
}
