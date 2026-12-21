"use client";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";

export interface TransferItem {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}
export interface TransferProps {
  /** Field name of the checkboxes, e.g. "screens[]". */
  name: string;
  /** The legend. */
  label: ReactNode;
  items: TransferItem[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Pane titles (default "Có thể chọn", "Đã chọn"). */
  titles?: [string, string];
  /** Noun in the announcement "Đã thêm 3 màn hình" (default "mục"). */
  noun?: string;
  disabled?: boolean;
  /** Error under the panes (aria-invalid on the fieldset). */
  error?: ReactNode;
  /** Id of the error text (default generated). */
  errorId?: string;
  /** Remote search: no filtering in the browser, onSearch gets the query; replace items with the results. */
  remote?: boolean;
  onSearch?: (query: string, pane: "source" | "target") => void;
  /** aria-busy while remote results load. */
  loading?: boolean;
  className?: string;
  /** Props for an item's label text, by value (e.g. data-at-longtext). */
  labelProps?: (item: TransferItem) => Record<string, string> | undefined;
}

/** Move items between "available" and "selected" (spec 2026-12-17-components-3b-design.md §3). Without JS: one checkbox list. */
export function Transfer({ name, label, items, value, defaultValue, onValueChange, titles, noun, disabled, error, errorId, remote, onSearch, loading, className, labelProps }: TransferProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLFieldSetElement>({ onChange: (v) => onValueChange?.(v as string[]) });
  useControlledValue(node, value, rev);
  const autoId = useId();
  const errId = errorId ?? autoId;
  const search = useRef(onSearch);
  search.current = onSearch;
  useEffect(() => {
    const el = node.current;
    if (!el) return;
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ query: string; pane: "source" | "target" }>).detail;
      search.current?.(d.query, d.pane);
    };
    el.addEventListener("at:search", on);
    return () => el.removeEventListener("at:search", on);
  }, [node]);
  const selected = new Set(value ?? defaultValue ?? []);
  return (
    <fieldset
      ref={ref}
      className={cx("at-transfer", className)}
      data-at-transfer=""
      data-at-transfer-noun={noun}
      data-source-title={titles?.[0]}
      data-target-title={titles?.[1]}
      data-at-remote={remote ? "" : undefined}
      disabled={disabled}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errId : undefined}
      aria-busy={loading ? true : undefined}
    >
      <legend className="at-transfer__legend">{label}</legend>
      <ul className="at-transfer__list">
        {items.map((it) => (
          <li key={it.value}>
            <label className="at-checkbox">
              <input className="at-checkbox__input" type="checkbox" name={name} value={it.value} defaultChecked={selected.has(it.value)} disabled={it.disabled} />
              <span className="at-checkbox__box" />
              <span className="at-checkbox__label" {...labelProps?.(it)}>{it.label}</span>
            </label>
          </li>
        ))}
      </ul>
      {error && <p className="at-transfer__error" id={errId}>{error}</p>}
    </fieldset>
  );
}
