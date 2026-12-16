"use client";
import { useEffect, useState, type FieldsetHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { Icon } from "@adtrue/icons";
import { cx } from "../utils/cx";
import { formatIsoDate } from "./date-picker";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";

export interface DateRange {
  from: string;
  to: string;
}
export interface DateRangePickerProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "defaultValue"> {
  /** Id prefix: inputs are `<id>-from` and `<id>-to`. */
  id: string;
  legend: ReactNode;
  nameFrom?: string;
  nameTo?: string;
  fromLabel?: ReactNode;
  toLabel?: ReactNode;
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange) => void;
  lang?: string;
  pickLabel?: string;
  legendProps?: HTMLAttributes<HTMLLegendElement>;
  /** Attributes for both date fields: readOnly, disabled, aria-invalid, aria-describedby (state-debt §3). */
  fieldProps?: Pick<InputHTMLAttributes<HTMLInputElement>, "readOnly" | "disabled" | "aria-invalid" | "aria-describedby">;
}
/** Pick start and end dates, with presets (Today, 7 days, 30 days, This month). */
export function DateRangePicker({ id, legend, nameFrom = "from", nameTo = "to", fromLabel = "Từ", toLabel = "Đến", value, defaultValue, onValueChange, lang, pickLabel = "Chọn khoảng ngày", legendProps, fieldProps, className, ...rest }: DateRangePickerProps) {
  // Last picked range: a re-render must not reset the hidden inputs (for type=hidden, defaultValue IS the value).
  const [picked, setPicked] = useState<DateRange>(defaultValue ?? { from: "", to: "" });
  // Native date inputs submit ISO before JavaScript runs (see DatePicker); their initial values never change.
  const [initial] = useState<DateRange>(value ?? defaultValue ?? { from: "", to: "" });
  const [upgraded, setUpgraded] = useState(false);
  useEffect(() => setUpgraded(true), []);
  const { ref, node, rev } = useBehaviorNode<HTMLFieldSetElement>({
    onChange: (v) => {
      setPicked(v as DateRange);
      onValueChange?.(v as DateRange);
    },
  });
  useControlledValue(node, value, rev);
  const r = value ?? picked;
  const field = (suffix: "from" | "to", label: ReactNode, name: string, iso: string) => (
    <>
      <label className="at-daterange__label" htmlFor={`${id}-${suffix}`}>{label}</label>
      <input className={`at-input at-daterange__${suffix}`} id={`${id}-${suffix}`} type={upgraded ? "text" : "date"} name={upgraded ? undefined : name} defaultValue={(upgraded ? formatIsoDate(iso, lang ?? "vi") : initial[suffix]) || undefined} {...fieldProps} />
      <input type="hidden" data-at-iso={`${id}-${suffix}`} name={upgraded ? name : undefined} defaultValue={iso} />
    </>
  );
  return (
    <fieldset ref={ref} className={cx("at-daterange", className)} data-at-daterange="" lang={lang} {...rest}>
      <legend className="at-daterange__legend" {...legendProps}>{legend}</legend>
      {field("from", fromLabel, nameFrom, r.from)}
      {field("to", toLabel, nameTo, r.to)}
      <button type="button" className="at-icon-btn at-icon-btn--sm at-daterange__toggle" aria-label={pickLabel} aria-haspopup="dialog" aria-expanded="false">
        <Icon name="calendar-month" size={16} />
      </button>
      <div className="at-daterange__popover" role="dialog" aria-label={pickLabel} hidden />
    </fieldset>
  );
}
