"use client";
import { useEffect, useId, useRef, useState, type HTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { setValue } from "@adtrue/js/lib";
import { cx } from "../utils/cx";
import { useBehaviorNode } from "../utils/use-behavior";

export interface InlineEditProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** The saved value shown as text. */
  value: string;
  /** Name of the field, e.g. "Tên playlist": names the input and the pencil ("Sửa Tên playlist: …"). */
  label: string;
  /** The edit page: the pencil links there without JavaScript. */
  editHref?: string;
  /** Where the form posts when there is no onSave. */
  formAction?: string;
  name?: string;
  /** Saves the value; while pending Save is busy; a rejection shows its message and keeps the form open. */
  onSave?: (value: string) => Promise<void> | void;
  maxLength?: number;
  required?: boolean;
  /** The pencil is a disabled button. */
  disabled?: boolean;
  /** Plain text, no pencil. */
  readOnly?: boolean;
  /** Render the form open (e.g. after a failed post), with this text in the input. */
  draft?: string;
  /** Error under the input (aria-invalid); renders the form open. */
  error?: string;
  /** Id of the error text (default generated). */
  errorId?: string;
  /** Save button busy (aria-busy); renders the form open. */
  loading?: boolean;
  /** What screen readers hear after a save (default "Đã lưu", or "Saved" when the nearest lang is not Vietnamese). */
  savedText?: string;
  /** Props for the value text (at-inline-edit__value). */
  valueProps?: HTMLAttributes<HTMLSpanElement> & Record<`data-${string}`, string>;
}

const svg = (name: "pencil" | "check" | "x") => <Icon name={name} size={16} />;

/** Edit one short text value in place (spec 2026-12-17-components-3b-design.md §4). Never inside another <form>. */
export function InlineEdit({ value, label, editHref, formAction, name, onSave, maxLength, required, disabled, readOnly, draft, error: errorProp, errorId, loading, savedText, valueProps, className, ...rest }: InlineEditProps) {
  const { ref, node } = useBehaviorNode<HTMLDivElement>();
  const autoId = useId();
  const errId = errorId ?? autoId;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>(errorProp);
  useEffect(() => setError(errorProp), [errorProp]);
  const save = useRef(onSave);
  save.current = onSave;
  useEffect(() => {
    const el = node.current;
    if (!el) return;
    const onSubmit = async (e: Event) => {
      if (!save.current) return;
      e.preventDefault();
      const v = (e as CustomEvent<{ value: string }>).detail.value;
      setBusy(true);
      try {
        await save.current(v);
        setError(undefined);
        setValue(el, v);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setBusy(false);
      }
    };
    el.addEventListener("at:submit", onSubmit);
    return () => el.removeEventListener("at:submit", onSubmit);
  }, [node]);
  const valueEl = <span {...valueProps} className={cx("at-inline-edit__value", valueProps?.className)}>{value}</span>;
  if (readOnly) return <div className={cx("at-inline-edit", className)} {...rest}>{valueEl}</div>;
  const editLabel = `Sửa ${label}: ${value}`;
  const openAtStart = draft !== undefined || errorProp !== undefined || loading;
  return (
    <div ref={ref} className={cx("at-inline-edit", className)} data-at-inline-edit="" data-at-saved-text={savedText} data-state={openAtStart ? "editing" : undefined} {...rest}>
      {valueEl}
      {disabled || !editHref ? (
        <button className="at-icon-btn at-icon-btn--sm at-inline-edit__edit" type="button" disabled={disabled} aria-label={editLabel}>{svg("pencil")}</button>
      ) : (
        <a className="at-icon-btn at-icon-btn--sm at-inline-edit__edit" href={editHref} aria-label={editLabel}>{svg("pencil")}</a>
      )}
      <form className="at-inline-edit__form" method="post" action={formAction} hidden={!openAtStart} data-at-js-only={openAtStart ? undefined : ""}>
        <input
          className="at-input at-input--sm"
          name={name}
          defaultValue={draft ?? value}
          aria-label={label}
          required={required}
          maxLength={maxLength}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
        />
        <button className="at-icon-btn at-icon-btn--sm" type="submit" aria-label="Lưu" aria-busy={busy || loading || undefined}>{svg("check")}</button>
        <button className="at-icon-btn at-icon-btn--sm" type="button" data-at-close="" aria-label="Huỷ">{svg("x")}</button>
        {error && <p className="at-inline-edit__error" id={errId} role="alert">{error}</p>}
      </form>
    </div>
  );
}
