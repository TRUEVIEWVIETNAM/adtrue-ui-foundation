"use client";
import type { CSSProperties } from "react";
import { cx } from "../utils/cx";
import { useBehaviorNode, useControlledValue } from "../utils/use-behavior";

export interface ColorPickerPreset {
  /** "#5b3cc4". */
  value: string;
  /** Colour name read after the code: "Tím AdTRUE". */
  label: string;
  disabled?: boolean;
}

export interface ColorPickerProps {
  /** Id of the colour input (the field's <label for>). */
  id?: string;
  name?: string;
  /** Controlled value ("#5b3cc4"): the colour goes back to it unless the parent updates it from onChange. */
  value?: string;
  defaultValue?: string;
  /** Called with the new colour, lower case ("#0e7490"). */
  onChange?: (value: string) => void;
  /** Preset discs (JS only), up to 12. */
  presets?: ColorPickerPreset[];
  /** Background the colour is read against: shows the contrast line ("Tương phản 7,1:1 với nền: đạt"). */
  contrastWith?: string;
  size?: "sm" | "lg";
  disabled?: boolean;
  readOnly?: boolean;
  /** aria-invalid on the colour input (a server error); point aria-describedby at the message. */
  invalid?: boolean;
  "aria-describedby"?: string;
  /** Name of the colour input when it has no <label for> (inside a fieldset). */
  "aria-label"?: string;
  labels?: { hex?: string; presets?: string };
  className?: string;
}

/** Any colour as a hex code (spec 2026-12-18-components-3e-design.md §1). Without JS: the system colour dialog only. */
export function ColorPicker({ id, name, value, defaultValue = "#5b3cc4", onChange, presets, contrastWith, size, disabled, readOnly, invalid, "aria-describedby": describedBy, "aria-label": ariaLabel, labels, className }: ColorPickerProps) {
  const { ref, node, rev } = useBehaviorNode<HTMLDivElement>({ onChange: (v) => onChange?.(v as string) });
  useControlledValue(node, value, rev);
  const initial = (value ?? defaultValue).toLowerCase();
  return (
    <div
      ref={ref}
      className={cx("at-color-picker", size && `at-color-picker--${size}`, className)}
      data-at-color-picker=""
      data-at-contrast-with={contrastWith}
    >
      <input className="at-color-picker__native" type="color" id={id} name={name} defaultValue={initial} disabled={disabled} aria-label={ariaLabel} aria-invalid={invalid ? true : undefined} aria-describedby={describedBy} />
      <input className={cx("at-input", size && `at-input--${size}`, "at-color-picker__input")} data-at-js-only="" hidden aria-label={labels?.hex ?? "Mã màu (hex)"} defaultValue={initial.toUpperCase()} maxLength={7} spellCheck={false} autoComplete="off" disabled={disabled} readOnly={readOnly} />
      {presets?.length ? (
        <div className="at-color-picker__presets" role="group" aria-label={labels?.presets ?? "Màu gợi ý"} data-at-js-only="" hidden>
          {presets.map((p) => (
            <button key={p.value} type="button" className="at-color-picker__preset" style={{ "--at-swatch": p.value } as CSSProperties} disabled={disabled || p.disabled} aria-label={`${p.value.toUpperCase()} · ${p.label}`} aria-pressed={p.value.toLowerCase() === initial} />
          ))}
        </div>
      ) : null}
      {contrastWith ? <p className="at-field__hint at-color-picker__contrast" aria-live="polite" data-at-js-only="" hidden /> : null}
    </div>
  );
}
