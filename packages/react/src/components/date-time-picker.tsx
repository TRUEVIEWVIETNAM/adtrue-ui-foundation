"use client";
import { useEffect, useState, type InputHTMLAttributes } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";
import { isVi } from "@adtrue/js/lib";

/** ISO yyyy-mm-ddTHH:mm → dd/mm/yyyy HH:mm (vi) for the visible input. */
export const formatIsoDateTime = (iso: string | undefined, lang = "vi") => {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})$/.exec(iso ?? "");
  return !m ? "" : isVi(lang) ? `${m[3]}/${m[2]}/${m[1]} ${m[4]}` : `${m[1]}-${m[2]}-${m[3]} ${m[4]}`;
};

export interface DateTimePickerProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "type" | "size"> {
  /** Input height xs–xl (28–52px). */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Form field name; the hidden input submits ISO yyyy-mm-ddTHH:mm. */
  name?: string;
  /** ISO yyyy-mm-ddTHH:mm (controlled). */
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
/** dd/mm/yyyy hh:mm input with a calendar + time popup; submits yyyy-mm-ddTHH:mm through a hidden input. */
export function DateTimePicker({ size, id, name, value, defaultValue, onValueChange, lang, pickLabel = "Chọn ngày giờ", calendarLabel = "Lịch", className, ...rest }: DateTimePickerProps) {
  // Last picked date: a re-render must not reset the hidden input (for type=hidden, defaultValue IS the value).
  const [picked, setPicked] = useState(defaultValue ?? "");
  // The server renders a native datetime-local input that submits ISO without JavaScript; the behavior turns it into dd/mm/yyyy hh:mm text
  // and hands the name to the hidden twin. Its initial value never changes, so React leaves the upgraded input alone.
  const [initial] = useState(value ?? defaultValue ?? "");
  // After mount the behavior has upgraded the input; render what it made (React re-applies type and name on every update).
  const [upgraded, setUpgraded] = useState(false);
  useEffect(() => setUpgraded(true), []);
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
    <div ref={ref} className="at-datetimepicker" data-at-datetimepicker="" lang={lang}>
      <input
        className={cx("at-input", size && size !== "md" && `at-input--${size}`, "at-datetimepicker__input", className)}
        id={id}
        type={upgraded ? "text" : "datetime-local"}
        name={upgraded ? undefined : name}
        defaultValue={(upgraded ? formatIsoDateTime(iso, fmt) : initial) || undefined}
        {...rest}
      />
      <input type="hidden" data-at-iso={id} name={upgraded ? name : undefined} defaultValue={iso} />
      <button type="button" className="at-icon-btn at-icon-btn--sm at-datetimepicker__toggle" aria-label={pickLabel} aria-haspopup="dialog" aria-expanded="false">
        <Icon name="calendar-time" size={16} />
      </button>
      <div className="at-datetimepicker__popover" role="dialog" aria-label={calendarLabel} hidden />
    </div>
  );
}
