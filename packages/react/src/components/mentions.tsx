"use client";
import { useEffect, useRef, type ChangeEvent } from "react";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";

export interface MentionsPerson {
  id: string;
  /** Shown in the list and inserted as "@Name ". */
  name: string;
  /** Second line: department · city. */
  description?: string;
}

export interface MentionsProps {
  id?: string;
  name?: string;
  people: MentionsPerson[];
  /** The text. When it changes, ids whose "@Name" left the text are dropped (and onMentionsChange fires). */
  value?: string;
  defaultValue?: string;
  onChange?: (text: string) => void;
  /** Ids of the people mentioned, from picks only. */
  onMentionsChange?: (ids: string[]) => void;
  /** The text after "@" while it changes: fetch people and pass them in `people`. */
  onSearch?: (query: string) => void;
  /** aria-busy while people load. */
  loading?: boolean;
  /** Name of the hidden id inputs. */
  mentionsName?: string;
  rows?: number;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  "aria-describedby"?: string;
  className?: string;
}

/** A comment box where "@" mentions a colleague (spec 2026-12-18-components-3e-design.md §2). Without JS: a textarea. */
export function Mentions({ id, name, people, value, defaultValue, onChange, onMentionsChange, onSearch, loading, mentionsName = "mentions[]", rows = 3, disabled, readOnly, invalid, "aria-describedby": describedBy, className }: MentionsProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLDivElement>({ onChange: (v) => onMentionsChange?.(v as string[]) });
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
  return (
    <div ref={ref} className={cx("at-mentions", className)} data-at-mentions={mentionsName === "mentions[]" ? "" : mentionsName} aria-busy={loading ? true : undefined}>
      <textarea
        className="at-textarea at-mentions__input"
        id={id}
        name={name}
        rows={rows}
        defaultValue={value ?? defaultValue}
        onChange={onChange ? (e: ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value) : undefined}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
      />
      <datalist className="at-mentions__people">
        {people.map((p) => <option key={p.id} value={p.name} data-id={p.id} label={p.description} />)}
      </datalist>
    </div>
  );
}
