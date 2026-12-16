import { controllers, emit, generated, isLocked, type Behavior } from "../core";
import { Calendar, formatDate, fromISO, parseDate, strings, toISO } from "../calendar";
import { restoreFocus } from "../focus";
import { clickFromLabel, float, onOutside, spriteUrl } from "../overlay";

/** Lang for date formatting: nearest [lang], defaulting to vi. */
export const langOf = (el: Element) => el.closest("[lang]")?.getAttribute("lang") || "vi";

/** How a picker shows and reads its value: ISO for the form, display text for people. */
export interface ValueCodec<T> {
  /** Native input type used before JavaScript (and restored on destroy). */
  native: string;
  placeholder: (lang: string) => string;
  fromISO: (iso: string) => T | null;
  toISO: (v: T) => string;
  format: (v: T | null, lang: string) => string;
  parse: (text: string, lang: string) => T | null;
}

export const dateCodec: ValueCodec<Date> = {
  native: "date",
  placeholder: (lang) => (lang.startsWith("vi") ? "dd/mm/yyyy" : "yyyy-mm-dd"),
  fromISO,
  toISO,
  format: formatDate,
  parse: parseDate,
};

/**
 * Replace a native date-like input with a text input (display format) plus a hidden ISO input carrying the name.
 * Three starting points:
 * - plain HTML: a native input alone → the hidden input is created;
 * - framework server render: a native input (it submits without JavaScript) plus a nameless `input[data-at-iso]` twin
 *   → the twin is reused and takes the name;
 * - adopt mode: the input is already text and the twin already carries the name → both are used as rendered.
 * `onUserChange` fires when the user types a valid value or clears it.
 */
export function splitInput<T>(input: HTMLInputElement, lang: string, codec: ValueCodec<T>, onUserChange?: (v: T | null) => void) {
  const next = input.nextElementSibling;
  const twin =
    (input.id && input.parentElement?.querySelector<HTMLInputElement>(`input[type="hidden"][data-at-iso="${CSS.escape(input.id)}"]`)) ||
    (next instanceof HTMLInputElement && next.type === "hidden" && next.hasAttribute("data-at-iso") ? next : null);
  // The attribute, not .type: browsers without the native type (month in Firefox / Safari) report "text".
  const adopted = (input.getAttribute("type") ?? "text") !== codec.native && !!twin;
  const name = input.getAttribute("name");
  const placeholder = input.getAttribute("placeholder");
  // A no-JS pattern (yyyy-mm) would reject the display format: drop it while upgraded.
  const pattern = input.getAttribute("pattern");
  const hidden = twin ?? generated(document.createElement("input"));
  if (!adopted) {
    hidden.type = "hidden";
    hidden.setAttribute("data-at-iso", input.id || "");
    if (name) hidden.name = name;
    hidden.value = input.value;
    input.removeAttribute("name");
    input.type = "text";
    input.placeholder = codec.placeholder(lang);
    input.removeAttribute("pattern");
    input.value = codec.format(codec.fromISO(hidden.value), lang);
    // Keep the attribute in sync too, so form reset and server-rendered twins show the display format.
    if (input.value) input.setAttribute("value", input.value);
    else input.removeAttribute("value");
    if (!twin) input.after(hidden);
  }
  const set = (v: T | null) => {
    hidden.value = v ? codec.toISO(v) : "";
    input.value = codec.format(v, lang);
    input.removeAttribute("aria-invalid");
    hidden.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const onChange = () => {
    if (!input.value.trim()) {
      set(null);
      onUserChange?.(null);
      return;
    }
    const v = codec.parse(input.value, lang);
    if (v) {
      set(v);
      onUserChange?.(v);
    } else input.setAttribute("aria-invalid", "true");
  };
  input.addEventListener("change", onChange);
  /** Put the native input back (for destroy / Drupal detach); adopted markup is left as rendered, a framework's twin is kept. */
  const restore = () => {
    input.removeEventListener("change", onChange);
    if (adopted) return;
    input.type = codec.native;
    input.value = hidden.value;
    if (name) input.setAttribute("name", name);
    if (placeholder === null) input.removeAttribute("placeholder");
    else input.setAttribute("placeholder", placeholder);
    if (pattern !== null) input.setAttribute("pattern", pattern);
    if (twin) hidden.removeAttribute("name");
    else hidden.remove();
  };
  return { hidden, set, get: () => codec.fromISO(hidden.value), restore };
}

/** splitInput for a native date input (dd/mm/yyyy ↔ yyyy-mm-dd). */
export const splitDateInput = (input: HTMLInputElement, lang: string, onUserChange?: (d: Date | null) => void) =>
  splitInput(input, lang, dateCodec, onUserChange);

export function iconButton(cls: string, label: string, icon: string): HTMLButtonElement {
  const b = generated(document.createElement("button"));
  b.type = "button";
  b.className = `at-icon-btn at-icon-btn--sm ${cls}`;
  b.setAttribute("aria-label", label);
  b.setAttribute("aria-haspopup", "dialog");
  b.setAttribute("aria-expanded", "false");
  b.innerHTML = `<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="${spriteUrl()}#at-icon-${icon}"/></svg>`;
  return b;
}

/** Date picker: dd/mm/yyyy text input with a calendar popover; submits ISO through a hidden input. */
export const datepicker: Behavior = {
  name: "datepicker",
  selector: "[data-at-datepicker]",
  attach(el) {
    const input = el.querySelector<HTMLInputElement>(".at-datepicker__input");
    if (!input) return;
    const lang = langOf(el);
    const s = strings(lang);
    const changed = (d: Date | null) => emit(el, "at:change", { value: d ? toISO(d) : "" });
    const value = splitDateInput(input, lang, changed);
    // Adopt toggle/popover rendered by a framework, or create them.
    const toggle = el.querySelector<HTMLButtonElement>(":scope > .at-datepicker__toggle") ?? iconButton("at-datepicker__toggle", s.pick, "calendar-month");
    const pop = el.querySelector<HTMLElement>(":scope > .at-datepicker__popover") ?? generated(document.createElement("div"));
    if (!pop.isConnected) {
      pop.className = "at-datepicker__popover";
      pop.setAttribute("role", "dialog");
      pop.setAttribute("aria-label", s.calendar);
      pop.hidden = true;
    }
    if (!toggle.isConnected) el.append(toggle);
    if (!pop.isConnected) el.append(pop);
    let stopFloat: (() => void) | undefined;
    const close = (focus: boolean) => {
      pop.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      stopFloat?.();
      stopFloat = undefined;
      pop.removeAttribute("style");
      if (focus) restoreFocus(toggle);
    };
    const start = () => value.get() ?? new Date(new Date().setHours(0, 0, 0, 0));
    const cal = new Calendar(lang, { month: start(), focus: start() }, (d) => {
      value.set(d);
      changed(d);
      close(true);
    }, undefined, () => close(true));
    pop.append(cal.el);
    /** `moveFocus` false (a click in the field) keeps the caret in the field so people can still type. */
    const open = (moveFocus = true) => {
      if (isLocked(input)) return;
      const f = start();
      cal.state = { month: new Date(f.getFullYear(), f.getMonth(), 1), focus: f, selected: value.get() };
      cal.render();
      pop.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      stopFloat = float(input, pop);
      if (moveFocus) cal.focusDay();
    };
    const onToggle = () => (pop.hidden ? open() : close(true));
    const onFieldClick = () => pop.hidden && !clickFromLabel(input) && open(false);
    // ArrowDown in the field moves into the calendar (opening it if needed).
    const onFieldKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowDown" || e.altKey) return;
      e.preventDefault();
      if (pop.hidden) open();
      else cal.focusDay();
    };
    toggle.addEventListener("click", onToggle);
    input.addEventListener("click", onFieldClick);
    input.addEventListener("keydown", onFieldKey);
    const stopOutside = onOutside([el], () => !pop.hidden && close(false));
    controllers.set(el, { setValue: (v) => value.set(fromISO(String(v ?? ""))) });
    return () => {
      controllers.delete(el);
      stopOutside();
      close(false);
      toggle.removeEventListener("click", onToggle);
      input.removeEventListener("click", onFieldClick);
      input.removeEventListener("keydown", onFieldKey);
      cal.el.remove();
      if (toggle.hasAttribute("data-at-generated")) toggle.remove();
      if (pop.hasAttribute("data-at-generated")) pop.remove();
      value.restore();
    };
  },
};
