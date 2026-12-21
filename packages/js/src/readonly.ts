import { lockedBy, onInit, shared } from "./core";

/**
 * Read-only guard (spec 2026-12-16-state-debt-design.md §4.1, §6): DS controls marked aria-readonly="true" (on the
 * control, or on its role="radiogroup" group) keep their value. One listener set per document, capture phase;
 * Tab, Shift+Tab and Escape always pass, so focus still moves through the control.
 */
interface Guard {
  selector: string;
  /** Keys that would change the value. */
  keys: RegExp;
  /** Block clicks (checkbox / radio: a click on the input or its label, or Space, toggles it). */
  click?: boolean;
  /** Block pointer presses (a range thumb moves on press and drag; a <select> opens). */
  pointer?: boolean;
  /** Put the value back if it changes anyway (a touch drag, assistive tech) and swallow the input / change event. */
  revert?: boolean;
  /** Keys blocked with Alt held too (Alt+↓ opens a native <select> list on Windows and Linux); other Alt shortcuts pass. */
  alt?: RegExp;
}
const ARROWS = "Arrow(?:Up|Down|Left|Right)|Home|End";
const GUARDED: Guard[] = [
  // <select> changes with arrows, Home/End, PageUp/PageDown, Space and type-ahead letters; Alt+↓ and F4 open its native
  // list, where a pick never passes the page's key handlers, so a change that gets through anyway is put back.
  { selector: "select.at-select__control", keys: /^(Arrow(Up|Down|Left|Right)|Home|End|PageUp|PageDown| |Spacebar|F4|.)$/u, pointer: true, revert: true, alt: /^Arrow(Up|Down)$/ },
  {
    selector: ".at-checkbox__input, .at-switch__input, .at-chip__input, .at-checkbox-card__input, .at-radio__input, .at-radio-card__input, .at-segmented__input, .at-swatch__input",
    keys: new RegExp(`^(${ARROWS})$`),
    click: true,
  },
  { selector: ".at-slider, .at-range-slider__input", keys: new RegExp(`^(${ARROWS}|PageUp|PageDown)$`), pointer: true, revert: true },
];

const guardOf = (t: EventTarget | null): Guard | undefined => {
  if (!(t instanceof Element) || (t as HTMLInputElement).disabled || !lockedBy(t)) return undefined;
  return GUARDED.find((g) => t.matches(g.selector));
};

const installed = shared("readonlyGuard", () => new WeakSet<Document>());

export function installReadonlyGuard(doc: Document = document): void {
  if (installed.has(doc)) return;
  installed.add(doc);
  // Value of a locked range when a press or focus starts, put back if it changes anyway. No touchstart listener:
  // a non-passive one on the document would hold every scroll on touch screens.
  const kept = new WeakMap<Element, string>();
  const keep = (e: Event) => {
    const g = guardOf(e.target);
    if (g?.revert) kept.set(e.target as Element, (e.target as HTMLInputElement).value);
    return g;
  };
  const onPointer = (e: Event) => keep(e)?.pointer && e.preventDefault();
  for (const type of ["pointerdown", "mousedown"]) doc.addEventListener(type, onPointer, true);
  doc.addEventListener("focusin", keep, true);
  const onValue = (e: Event) => {
    const t = e.target as HTMLInputElement;
    if (!guardOf(t)?.revert || !kept.has(t)) return;
    t.value = kept.get(t)!;
    e.stopImmediatePropagation();
  };
  doc.addEventListener("input", onValue, true);
  doc.addEventListener("change", onValue, true);
  doc.addEventListener("click", (e) => guardOf(e.target)?.click && e.preventDefault(), true);
  doc.addEventListener("keydown", (e) => {
    const g = guardOf(e.target);
    if (g && !e.ctrlKey && !e.metaKey && (e.altKey ? !!g.alt?.test(e.key) : g.keys.test(e.key))) e.preventDefault();
  }, true);
}

onInit(() => typeof document !== "undefined" && installReadonlyGuard(document));
