"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";
import { Icon } from "@adtrue/icons";

export interface TreeSelectItem {
  value: string;
  label: string;
  children?: TreeSelectItem[];
}
export interface TreeSelectProps {
  /** Id of the trigger: point the field's <label htmlFor> at it. */
  id: string;
  /** Field name of the leaf checkboxes, e.g. "screens[]". */
  name: string;
  /** Names the tree and the search box (the visible label is the field's own <label>). */
  label: string;
  items: TreeSelectItem[];
  /** Picked leaf values. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Trigger text when nothing is picked (default "Chọn…"). */
  placeholder?: string;
  searchPlaceholder?: string;
  invalid?: boolean;
  "aria-describedby"?: string;
  disabled?: boolean;
  readOnly?: boolean;
  /** Remote search: no filtering in the browser, onSearch gets the query; replace items with the results. */
  remote?: boolean;
  onSearch?: (query: string) => void;
  /** aria-busy on the popup while remote results load. */
  loading?: boolean;
  className?: string;
}

const leaves = (it: TreeSelectItem): number => (it.children ? it.children.reduce((n, c) => n + leaves(c), 0) : 1);

/** Pick several items of a hierarchy in one field (spec 2026-12-17-components-3b-design.md §1). Without JS: the checkbox tree. */
export function TreeSelect({ id, name, label, items, value, defaultValue, onValueChange, placeholder = "Chọn…", searchPlaceholder = "Tìm", invalid, "aria-describedby": describedBy, disabled, readOnly, remote, onSearch, loading, className }: TreeSelectProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLDivElement>({ onChange: (v) => onValueChange?.(v as string[]) });
  useControlledValue(node, value, rev);
  const search = useRef(onSearch);
  search.current = onSearch;
  useEffect(() => {
    const el = node.current;
    if (!el) return;
    const on = (e: Event) => search.current?.((e as CustomEvent<{ query: string }>).detail.query);
    el.addEventListener("at:search", on);
    return () => el.removeEventListener("at:search", on);
  }, [node]);
  const picked = new Set(value ?? defaultValue ?? []);
  // A checkbox has no readonly: read-only boxes are disabled (they cannot change before JS runs) and a hidden input
  // sends each pick, as a read-only field still submits its value.
  const locked = disabled || readOnly;
  const row = (it: TreeSelectItem): ReactNode =>
    it.children ? (
      <li key={it.value} className="at-tree__item">
        <input className="at-tree__check" type="checkbox" aria-label={it.label} disabled={locked} />
        <details className="at-tree__group">
          <summary className="at-tree__label">
            {it.label}
            <span className="at-tree__count">{leaves(it)}</span>
          </summary>
          <ul className="at-tree__children">{it.children.map(row)}</ul>
        </details>
      </li>
    ) : (
      <li key={it.value} className="at-tree__item">
        <label className="at-tree__leaf">
          <input className="at-tree__check" type="checkbox" name={name} value={it.value} defaultChecked={picked.has(it.value)} disabled={locked} />
          {it.label}
        </label>
        {readOnly && !disabled && picked.has(it.value) && <input type="hidden" name={name} value={it.value} />}
      </li>
    );
  return (
    <div ref={ref} className={cx("at-tree-select", className)} data-at-tree-select="" data-at-remote={remote ? "" : undefined}>
      <div className="at-tree-select__control" data-at-js-only="" hidden>
        <span className="at-tree-select__tags" />
        <button
          className="at-tree-select__trigger"
          id={id}
          type="button"
          role="combobox"
          aria-haspopup="tree"
          aria-expanded="false"
          disabled={disabled}
          aria-readonly={readOnly ? true : undefined}
          aria-invalid={invalid ? true : undefined}
          aria-describedby={describedBy}
        >
          <span className="at-tree-select__placeholder">{placeholder}</span>
          <Icon name="chevron-down" size={16} />
        </button>
      </div>
      <div className="at-tree-select__content" aria-busy={loading ? true : undefined}>
        <input className="at-input at-input--sm at-tree-select__search" type="search" placeholder={searchPlaceholder} aria-label={`Tìm ${label}`} autoComplete="off" data-at-js-only="" hidden />
        <ul className="at-tree" data-at-tree="" data-at-tree-check="" aria-label={label}>
          {items.map(row)}
        </ul>
      </div>
    </div>
  );
}
