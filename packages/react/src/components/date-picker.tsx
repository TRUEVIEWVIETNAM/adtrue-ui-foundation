"use client";
import { useState, type InputHTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";

/** ISO yyyy-mm-dd → dd/mm/yyyy (vi) for the visible input. */
export const formatIsoDate = (iso: string | undefined, lang = "vi") => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "");
  return !m ? "" : lang.startsWith("vi") ? `${m[3]}/${m[2]}/${m[1]}` : iso!;
};

export interface DatePickerProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "type"> {
  /** Form field name; the hidden input submits ISO yyyy-mm-dd. */
  name?: string;
  /** ISO date (controlled). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (iso: string) => void;
  /** Visible format: vi → dd/mm/yyyy, others ISO. Default: the page's nearest [lang] (server render assumes vi). */
  lang?: string;
  pickLabel?: string;
  calendarLabel?: string;
  /** Required for the hidden input pairing. */
  id: string;
}
/** dd/mm/yyyy date input with a calendar popup; submits ISO through a hidden input. */
export function DatePicker({ id, name, value, defaultValue, onValueChange, lang, pickLabel = "Chọn ngày", calendarLabel = "Lịch", className, ...rest }: DatePickerProps) {
  // Last picked date: a re-render must not reset the hidden input (for type=hidden, defaultValue IS the value).
  const [picked, setPicked] = useState(defaultValue ?? "");
  const { ref, node, rev } = useBehaviorNode<HTMLDivElement>({
    onChange: (v) => {
      setPicked(v as string);
      onValueChange?.(v as string);
    },
  });
  useControlledValue(node, value, rev);
  const iso = value ?? picked;
  const fmt = lang ?? "vi";
  return (
    <div ref={ref} className="at-datepicker" data-at-datepicker="" lang={lang}>
      <input
        className={cx("at-input", "at-datepicker__input", className)}
        id={id}
        type="text"
        placeholder={fmt.startsWith("vi") ? "dd/mm/yyyy" : "yyyy-mm-dd"}
        defaultValue={formatIsoDate(iso, fmt) || undefined}
        {...rest}
      />
      <input type="hidden" data-at-iso={id} name={name} defaultValue={iso} />
      <button type="button" className="at-icon-btn at-icon-btn--sm at-datepicker__toggle" aria-label={pickLabel} aria-haspopup="dialog" aria-expanded="false">
        <Icon name="calendar_month" size={16} />
      </button>
      <div className="at-datepicker__popover" role="dialog" aria-label={calendarLabel} hidden />
    </div>
  );
}
