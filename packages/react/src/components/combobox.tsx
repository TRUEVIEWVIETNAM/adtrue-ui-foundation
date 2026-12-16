"use client";
import { useId, type InputHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";

/** An option whose submitted value differs from its text; `group` becomes an optgroup heading. */
export interface ComboboxOption {
  value: string;
  label: string;
  group?: string;
}

export interface ComboboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue"> {
  /**
   * Strings: free text with suggestions (a <datalist>).
   * Objects: one value from the list (a hidden <select> submits `value` under `name`; text that is not an option is reverted).
   */
  options: string[] | ComboboxOption[];
  /**
   * "text" or "select". Left out, it follows the first option, so an empty list (options still loading) gives the
   * text form and the field changes form when they arrive: set it when the options can start empty.
   */
  mode?: "text" | "select";
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Busy: aria-busy="true" shows a spinner at the end of the field while suggestions load. */
  loading?: boolean;
}
/** Type to filter suggestions (diacritic-insensitive). Give it an id + <label for>, or aria-label. */
export function Combobox({ options, mode, ...rest }: ComboboxProps) {
  const select = mode ? mode === "select" : options.length > 0 && typeof options[0] === "object";
  return select ? <ComboboxSelect options={options as ComboboxOption[]} {...rest} /> : <ComboboxText options={options as string[]} {...rest} />;
}

function ComboboxText({ options, value, defaultValue, onValueChange, loading, className, ...rest }: Omit<ComboboxProps, "options"> & { options: string[] }) {
  const listId = useId();
  const { ref, node, rev } = useBehaviorNode<HTMLDivElement>({ onChange: (v) => onValueChange?.(v as string) });
  useControlledValue(node, value, rev);
  return (
    <div ref={ref} className="at-combobox" data-at-combobox="" aria-busy={loading ? true : undefined}>
      <input
        className={cx("at-input", "at-combobox__input", className)}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded="false"
        defaultValue={value ?? defaultValue}
        {...rest}
      />
      <datalist id={rest.id ? `${rest.id}-list` : undefined}>
        {options.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
      <ul className="at-combobox__listbox" id={listId} role="listbox" hidden />
    </div>
  );
}

/** Groups in first-seen order, options in their given order. */
function grouped(options: ComboboxOption[]) {
  const out: Array<{ group?: string; items: ComboboxOption[] }> = [];
  for (const o of options) {
    const last = out[out.length - 1];
    if (last && last.group === o.group) last.items.push(o);
    else out.push({ group: o.group, items: [o] });
  }
  return out;
}

function ComboboxSelect({ options, value, defaultValue, onValueChange, loading, className, id, name, placeholder, required, disabled, form, ...rest }: Omit<ComboboxProps, "options"> & { options: ComboboxOption[] }) {
  const listId = useId();
  const { ref, node, rev } = useBehaviorNode<HTMLDivElement>({ onChange: (v) => onValueChange?.(v as string) });
  useControlledValue(node, value, rev);
  const option = (o: ComboboxOption) => (
    <option key={o.value} value={o.value}>
      {o.label}
    </option>
  );
  return (
    <div ref={ref} className="at-combobox" data-at-combobox="" aria-busy={loading ? true : undefined}>
      <select className="at-input at-combobox__native" id={id ? `${id}-native` : undefined} name={name} disabled={disabled} form={form} defaultValue={value ?? defaultValue ?? ""}>
        <option value="">{placeholder ?? ""}</option>
        {grouped(options).map((g, i) =>
          g.group ? (
            <optgroup key={`${g.group}-${i}`} label={g.group}>
              {g.items.map(option)}
            </optgroup>
          ) : (
            g.items.map(option)
          ),
        )}
      </select>
      <input
        className={cx("at-input", "at-combobox__input", className)}
        id={id}
        type="text"
        autoComplete="off"
        placeholder={placeholder}
        disabled={disabled}
        // The select is hidden: the browser shows "please fill in" on the visible input (empty when nothing is chosen).
        required={required}
        role="combobox"
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded="false"
        {...rest}
      />
      <ul className="at-combobox__listbox" id={listId} role="listbox" hidden />
    </div>
  );
}
