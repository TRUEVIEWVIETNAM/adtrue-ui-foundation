"use client";
import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import { useBehavior } from "../utils/use-behavior";

export interface TreeProps extends HTMLAttributes<HTMLUListElement> {
  "aria-label": string;
  /**
   * true: checkboxes tick whole branches; partial branches show indeterminate. "node": a tick picks that node itself and
   * includes its descendants (give every TreeGroup and TreeLeaf a `check`).
   */
  check?: boolean | "node";
  /** "single": rows with a value are options; one is selected (data-at-tree-select). */
  select?: "single";
  /** check: the ticked leaf values ("node": the ticked nodes); select: the picked value. */
  onValueChange?: (value: string[] | string) => void;
}
/** Expandable hierarchy built on <details>; arrow keys with JS. */
export function Tree({ check, select, onValueChange, className, ...rest }: TreeProps) {
  const ref = useBehavior<HTMLUListElement>({ onChange: (v) => onValueChange?.(v as string[] | string) });
  return <ul ref={ref} className={cx("at-tree", className)} data-at-tree="" data-at-tree-check={check === "node" ? "node" : check ? "" : undefined} data-at-tree-select={select} {...rest} />;
}

/** Count badge and row actions, in that order, after the row text. */
const rowEnd = (count: ReactNode, actions: ReactNode) => (
  <>
    {count != null && <span className="at-tree__count">{count}</span>}
    {actions != null && <span className="at-tree__actions">{actions}</span>}
  </>
);

export interface TreeCheck {
  name?: string;
  value: string;
  defaultChecked?: boolean;
  disabled?: boolean;
}

export interface TreeGroupProps extends HTMLAttributes<HTMLLIElement> {
  label: ReactNode;
  defaultOpen?: boolean;
  /** A checkbox in the row (Tree check); named after `label` when it is a string. */
  checkbox?: boolean;
  /** Tree check="node": the group's checkbox is a choice of its own, submitted under `name`. */
  check?: TreeCheck;
  /** Badge after the label (e.g. number of screens). */
  count?: ReactNode;
  /** Icon buttons shown on hover / focus. */
  actions?: ReactNode;
  /** Makes the group row an option (Tree select="single"). */
  value?: string;
}
export function TreeGroup({ label, defaultOpen, checkbox, check, count, actions, value, className, children, ...rest }: TreeGroupProps) {
  return (
    <li className={cx("at-tree__item", className)} {...rest}>
      {(checkbox || check) && (
        <input
          className="at-tree__check"
          type="checkbox"
          name={check?.name}
          value={check?.value}
          defaultChecked={check?.defaultChecked}
          disabled={check?.disabled}
          aria-label={typeof label === "string" ? label : undefined}
        />
      )}
      <details className="at-tree__group" open={defaultOpen}>
        <summary className="at-tree__label" data-value={value}>
          {label}
          {rowEnd(count, actions)}
        </summary>
        <ul className="at-tree__children">{children}</ul>
      </details>
    </li>
  );
}

export interface TreeLeafProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  current?: boolean;
  /** A checkbox leaf (rendered as a <label>): the value is submitted under `name` when ticked. */
  check?: TreeCheck;
  /** An option leaf for Tree select="single" (rendered as a <span>, or a link with href). */
  value?: string;
  /** The picked option on first render (data-selected; the behavior sets aria-selected). */
  selected?: boolean;
  count?: ReactNode;
  actions?: ReactNode;
}
export function TreeLeaf({ current, check, value, selected, count, actions, className, children, ...rest }: TreeLeafProps) {
  const cls = cx("at-tree__leaf", className);
  let row: ReactNode;
  if (check) {
    row = (
      <label className={cls}>
        <input className="at-tree__check" type="checkbox" name={check.name} value={check.value} defaultChecked={check.defaultChecked} disabled={check.disabled} />
        {children}
        {rowEnd(count, actions)}
      </label>
    );
  } else if (value != null && rest.href == null) {
    row = (
      <span className={cls} data-value={value} data-selected={selected ? "" : undefined}>
        {children}
        {rowEnd(count, actions)}
      </span>
    );
  } else {
    row = (
      <a className={cls} aria-current={current ? "page" : undefined} data-value={value} data-selected={selected ? "" : undefined} {...rest}>
        {children}
        {rowEnd(count, actions)}
      </a>
    );
  }
  return <li className="at-tree__item">{row}</li>;
}
