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
export interface TreeSelectBaseProps {
  /** Id of the trigger: point the field's <label htmlFor> at it. */
  id: string;
  /** Field name of the checkboxes, e.g. "screens[]", or of the radios (single), e.g. "folder". */
  name: string;
  /** Names the tree and the search box (the visible label is the field's own <label>). */
  label: string;
  items: TreeSelectItem[];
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
/** Several picks. */
export interface TreeSelectProps extends TreeSelectBaseProps {
  single?: false;
  /** "leaf" (default): a branch ticks its leaves, the values are leaves. "node": a tick picks that node itself and includes its descendants. */
  checkMode?: "leaf" | "node";
  /** Picked values: leaves, or nodes with checkMode="node". */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}
/** One node at any level. No clear button: give an optional field a first item with value "" ("Mọi thư mục"). */
export interface TreeSelectSingleProps extends TreeSelectBaseProps {
  single: true;
  checkMode?: undefined;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

const leaves = (it: TreeSelectItem): number => (it.children ? it.children.reduce((n, c) => n + leaves(c), 0) : 1);

/** Pick several items of a hierarchy, or one (single), in one field (spec 2026-12-17-components-3b-design.md §1). Without JS: the tree. */
export function TreeSelect({ id, name, label, items, single, checkMode, value, defaultValue, onValueChange, placeholder = "Chọn…", searchPlaceholder = "Tìm", invalid, "aria-describedby": describedBy, disabled, readOnly, remote, onSearch, loading, className }: TreeSelectProps | TreeSelectSingleProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLDivElement>({ onChange: (v) => (onValueChange as ((value: unknown) => void) | undefined)?.(v) });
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
  const picked = new Set([value ?? defaultValue ?? []].flat());
  // Every node is a choice of its own (node, single), not only the leaves.
  const nodes = single || checkMode === "node";
  const type = single ? "radio" : "checkbox";
  // A checkbox has no readonly: read-only boxes are disabled (they cannot change before JS runs) and a hidden input
  // sends each pick, as a read-only field still submits its value.
  const locked = disabled || readOnly;
  /** The hidden input of a read-only pick; not for one its picked ancestor already includes. */
  const sent = (it: TreeSelectItem, included: boolean) => readOnly && !disabled && !included && picked.has(it.value) && <input type="hidden" name={name} value={it.value} />;
  const row = (it: TreeSelectItem, included: boolean): ReactNode =>
    it.children ? (
      <li key={it.value} className="at-tree__item">
        <input
          className="at-tree__check"
          type={type}
          aria-label={it.label}
          disabled={locked}
          {...(nodes ? { name, value: it.value, defaultChecked: picked.has(it.value) } : undefined)}
        />
        <details className="at-tree__group">
          <summary className="at-tree__label">
            {it.label}
            {!nodes && <span className="at-tree__count">{leaves(it)}</span>}
          </summary>
          <ul className="at-tree__children">{it.children.map((c) => row(c, included || (checkMode === "node" && picked.has(it.value))))}</ul>
        </details>
        {nodes && sent(it, included)}
      </li>
    ) : (
      <li key={it.value} className="at-tree__item">
        <label className="at-tree__leaf">
          <input className="at-tree__check" type={type} name={name} value={it.value} defaultChecked={picked.has(it.value)} disabled={locked} />
          {it.label}
        </label>
        {sent(it, included)}
      </li>
    );
  return (
    <div ref={ref} className={cx("at-tree-select", className)} data-at-tree-select={single ? "single" : ""} data-at-remote={remote ? "" : undefined}>
      <div className="at-tree-select__control" data-at-js-only="" hidden>
        {!single && <span className="at-tree-select__tags" />}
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
          {single && <span className="at-tree-select__value" />}
          <Icon name="chevron-down" size={16} />
        </button>
      </div>
      <div className="at-tree-select__content" aria-busy={loading ? true : undefined}>
        <input className="at-input at-input--sm at-tree-select__search" type="search" placeholder={searchPlaceholder} aria-label={`Tìm ${label}`} autoComplete="off" data-at-js-only="" hidden />
        <ul className="at-tree" data-at-tree="" data-at-tree-check={single ? "single" : checkMode === "node" ? "node" : ""} aria-label={label}>
          {items.map((it) => row(it, false))}
        </ul>
      </div>
    </div>
  );
}
