// Read-only and invalid for choice controls (spec 2026-12-16-state-debt-design.md §6).
// A checkbox, switch or slider carries aria-readonly itself; a radio cannot, so its group gets role="radiogroup".

export interface LockProps {
  /** Keeps the value but blocks changes (aria-readonly; @adtrue/js blocks clicks, keys and drags). */
  readOnly?: boolean;
  /** Wrong value: aria-invalid, danger border; point aria-describedby at the at-field__error. */
  invalid?: boolean;
}

/** Attributes for an input that may carry aria-readonly (checkbox, switch, range). */
export const inputLock = ({ readOnly, invalid }: LockProps) => ({
  "aria-readonly": readOnly ? true : undefined,
  "aria-invalid": invalid ? true : undefined,
});

/** Attributes for a radio group: aria-readonly needs role="radiogroup" (a fieldset is a "group"). */
export const groupLock = ({ readOnly, invalid }: LockProps) => ({
  ...(readOnly ? { role: "radiogroup", "aria-readonly": true } : {}),
  "aria-invalid": invalid ? true : undefined,
});
