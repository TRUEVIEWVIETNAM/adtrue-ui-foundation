"use client";
import type { ReactNode } from "react";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";

export interface CascaderItem {
  value: string;
  label: string;
  children?: CascaderItem[];
}
export interface CascaderProps {
  /** Base field name: level k submits as `${name}[k]`. */
  name: string;
  /** The legend. */
  label: ReactNode;
  /** Name of each level ("Ngành", "Nhóm", "Loại"): one select per entry. */
  levels: string[];
  /** Empty option of each level (default "Chọn <level>"). */
  placeholders?: string[];
  items: CascaderItem[];
  /** The picked path, e.g. ["retail", "supermarket", "convenience"]. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
  readOnly?: boolean;
  /** Error under the field (aria-invalid on the fieldset). */
  error?: ReactNode;
  errorId?: string;
  /** Label of the no-JS button that asks the server for the next level (default "Nạp tầng tiếp"). */
  nextLabel?: string;
  className?: string;
  legendProps?: Record<string, string>;
}

/** Pick one leaf of a fixed, deep tree (spec 2026-12-17-components-3b-design.md §2). Without JS: one select per level. */
export function Cascader({ name, label, levels, placeholders, items, value, defaultValue, onValueChange, disabled, readOnly, error, errorId, nextLabel = "Nạp tầng tiếp", className, legendProps }: CascaderProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLFieldSetElement>({ onChange: (v) => onValueChange?.(v as string[]) });
  useControlledValue(node, value, rev);
  const path = value ?? defaultValue ?? [];
  const errId = errorId ?? `${name}-error`;
  /** Items of level k, grouped by their parent (level 0 has one group with no parent). */
  const groups = (k: number): { parent: CascaderItem | null; items: CascaderItem[] }[] => {
    let parents: (CascaderItem | null)[] = [null];
    for (let i = 0; i < k; i++) parents = parents.flatMap((p) => (p ? (p.children ?? []) : items)).filter((p) => p.children?.length);
    return parents.map((p) => ({ parent: p, items: p ? (p.children ?? []) : items }));
  };
  return (
    <fieldset ref={ref} className={cx("at-cascader", className)} data-at-cascader="" disabled={disabled} aria-invalid={error ? true : undefined} aria-describedby={error ? errId : undefined}>
      <legend className="at-cascader__legend" {...legendProps}>{label}</legend>
      {levels.map((level, k) => (
        <div className="at-select" key={level}>
          <select className="at-select__control" name={`${name}[${k}]`} aria-label={level} aria-readonly={readOnly ? true : undefined} defaultValue={path[k]}>
            <option value="">{placeholders?.[k] ?? `Chọn ${level.toLowerCase()}`}</option>
            {groups(k).map(({ parent, items: its }) => {
              const options = its.map((it) => (
                <option key={it.value} value={it.value} data-parent={parent?.value}>
                  {it.label}
                </option>
              ));
              return parent ? (
                <optgroup key={parent.value} label={parent.label}>
                  {options}
                </optgroup>
              ) : (
                options
              );
            })}
          </select>
        </div>
      ))}
      <button className="at-btn at-btn--sm at-cascader__next" type="submit" name="cascade" value="1">
        {nextLabel}
      </button>
      {error && (
        <p className="at-cascader__error" id={errId}>
          {error}
        </p>
      )}
    </fieldset>
  );
}
