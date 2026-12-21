import type { CSSProperties, ChangeEvent, FieldsetHTMLAttributes, ReactNode } from "react";
import { cx } from "../utils/cx";
import { groupLock } from "../utils/lock";

export interface SwatchOption {
  value: string;
  /** Colour name, read by screen readers (shown with `labelled`). */
  label: ReactNode;
  /** A CSS colour, normally a category token: "var(--at-color-category-3)"; a stored hex code ("#6b3ff2") also works. */
  color: string;
  /** Tick colour on this swatch (--at-swatch-on), for a light custom colour: "#000". */
  on?: string;
  disabled?: boolean;
}
export interface SwatchPickerProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange" | "defaultValue"> {
  legend: ReactNode;
  name: string;
  options: SwatchOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
  /** Show each colour's name beside its swatch. */
  labelled?: boolean;
  required?: boolean;
  /** Keeps the colour but blocks changes (role="radiogroup" + aria-readonly; @adtrue/js blocks clicks and keys). */
  readOnly?: boolean;
}
/** Pick one colour (for new data store the category index, not a hex code). Native radios: arrow keys move the choice. */
export function SwatchPicker({ legend, name, options, value, defaultValue, onChange, labelled, required, disabled, readOnly, className, ...rest }: SwatchPickerProps) {
  return (
    <fieldset className={cx("at-swatch", labelled && "at-swatch--labelled", className)} disabled={disabled} {...groupLock({ readOnly })} {...rest}>
      <legend className="at-swatch__legend">{legend}</legend>
      {options.map((o, i) => (
        <label key={o.value} className="at-swatch__item" style={{ "--at-swatch": o.color, ...(o.on ? { "--at-swatch-on": o.on } : {}) } as CSSProperties}>
          <input
            className="at-swatch__input"
            type="radio"
            name={name}
            value={o.value}
            checked={value !== undefined ? value === o.value : undefined}
            defaultChecked={value === undefined && defaultValue !== undefined ? defaultValue === o.value : undefined}
            onChange={onChange ? (e) => onChange(o.value, e) : undefined}
            disabled={o.disabled}
            required={required && i === 0 ? true : undefined}
          />
          <span className="at-swatch__label">{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
