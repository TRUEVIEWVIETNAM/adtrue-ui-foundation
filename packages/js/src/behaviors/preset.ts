import { controllers, emit, setInputValue, type Behavior } from "../core";

type Values = Record<string, string | string[]>;
type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Components whose field is set through their controller, so what they show (a date, tags, an option) follows. */
const PICKER =
  "[data-at-datepicker], [data-at-timepicker], [data-at-daterange], [data-at-monthpicker], [data-at-datetimepicker], [data-at-multiselect], [data-at-combobox]";

const parse = (b: Element): Values => {
  try {
    const v = JSON.parse(b.getAttribute("data-at-preset-values") ?? "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Values) : {};
  } catch {
    return {};
  }
};
const list = (v: string | string[]) => (Array.isArray(v) ? v.map(String) : [String(v)]);

function fields(scope: ParentNode, name: string): Field[] {
  return [...scope.querySelectorAll<Field>(`[name="${CSS.escape(name)}"]`)].filter((f) => f instanceof HTMLInputElement || f instanceof HTMLSelectElement || f instanceof HTMLTextAreaElement);
}

/** The value a group of same-named fields holds now: checkboxes and multiple selects as a list, the rest as a string. */
function current(fs: Field[]): string | string[] {
  const first = fs[0];
  if (first instanceof HTMLInputElement && first.type === "checkbox") return fs.filter((f) => (f as HTMLInputElement).checked).map((f) => f.value);
  if (first instanceof HTMLInputElement && first.type === "radio") return fs.find((f) => (f as HTMLInputElement).checked)?.value ?? "";
  if (first instanceof HTMLSelectElement && first.multiple) return [...first.selectedOptions].map((o) => o.value);
  return first.value;
}

function same(now: string | string[], want: string | string[]): boolean {
  if (Array.isArray(now) || Array.isArray(want)) {
    const a = list(now).sort();
    const b = list(want).sort();
    return a.length === b.length && a.every((v, i) => v === b[i]);
  }
  return now === String(want);
}

/** Set a field that does not belong to a picker. */
function setPlain(fs: Field[], v: string | string[]): void {
  const first = fs[0];
  if (first instanceof HTMLInputElement && (first.type === "checkbox" || first.type === "radio")) {
    const want = list(v);
    for (const f of fs as HTMLInputElement[]) f.checked = first.type === "checkbox" ? want.includes(f.value) : f.value === want[0];
  } else if (first instanceof HTMLSelectElement) {
    const want = list(v);
    for (const o of first.options) o.selected = first.multiple ? want.includes(o.value) : o.value === want[0];
  } else setInputValue(first as HTMLInputElement | HTMLTextAreaElement, String(v));
}

/** In a date range picker the named fields are the ISO twins; the visible field they stand for says from or to. */
function rangeEnd(root: Element, f: Field): "from" | "to" {
  const iso = f.getAttribute("data-at-iso");
  const shown = (iso && root.querySelector(`#${CSS.escape(iso)}`)) || f;
  return shown.classList.contains("at-daterange__to") ? "to" : "from";
}

/**
 * Preset: buttons that fill form fields with a common value. Each button's data-at-preset-values (JSON) maps field
 * names to values, in the nearest <form> (or the document). A click sets the fields (through the picker's setValue
 * when a field belongs to one), fires input and change on each, keeps focus and emits at:apply { values }.
 * aria-pressed says whether the fields still hold a button's values; it follows every input / change in the scope.
 */
export const preset: Behavior = {
  name: "preset",
  selector: "[data-at-preset]",
  attach(el) {
    const scope: ParentNode = el.closest("form") ?? document;
    const buttons = () => [...el.querySelectorAll<HTMLButtonElement>("button.at-preset__item")];
    const sync = () => {
      for (const b of buttons()) {
        const want = Object.entries(parse(b));
        const match =
          want.length > 0 &&
          want.every(([name, v]) => {
            const fs = fields(scope, name);
            return fs.length > 0 && same(current(fs), v);
          });
        b.setAttribute("aria-pressed", String(match));
      }
    };
    const apply = (values: Values) => {
      const changed: Field[] = [];
      const ranges = new Map<Element, { from?: string; to?: string }>();
      for (const [name, v] of Object.entries(values)) {
        const fs = fields(scope, name);
        if (!fs.length) continue;
        const root = fs[0].closest(PICKER);
        const ctl = root && controllers.get(root);
        if (root && ctl?.setValue && root.matches("[data-at-daterange]")) {
          const r = ranges.get(root) ?? {};
          r[rangeEnd(root, fs[0])] = String(v);
          ranges.set(root, r);
        } else if (root && ctl?.setValue) ctl.setValue(Array.isArray(v) ? v.map(String) : String(v));
        else setPlain(fs, v);
        changed.push(...fs);
      }
      // A date range takes both ends at once; an end the button does not name keeps its value.
      for (const [root, r] of ranges) {
        const now = (end: "from" | "to") => [...root.querySelectorAll<Field>("[name]")].find((f) => rangeEnd(root, f) === end)?.value ?? "";
        controllers.get(root)?.setValue?.({ from: r.from ?? now("from"), to: r.to ?? now("to") });
      }
      for (const f of changed) {
        f.dispatchEvent(new Event("input", { bubbles: true }));
        f.dispatchEvent(new Event("change", { bubbles: true }));
      }
      sync();
      emit(el, "at:apply", { values });
    };
    const onClick = (e: Event) => {
      const b = (e.target as Element).closest<HTMLButtonElement>("button.at-preset__item");
      if (!b || !el.contains(b) || b.disabled) return;
      apply(parse(b));
    };
    const onReset = () => setTimeout(sync);
    el.addEventListener("click", onClick);
    scope.addEventListener("input", sync, true);
    scope.addEventListener("change", sync, true);
    scope.addEventListener("reset", onReset, true);
    sync();
    if (el.hasAttribute("data-at-js-only")) el.hidden = false;
    return () => {
      el.removeEventListener("click", onClick);
      scope.removeEventListener("input", sync, true);
      scope.removeEventListener("change", sync, true);
      scope.removeEventListener("reset", onReset, true);
    };
  },
};
