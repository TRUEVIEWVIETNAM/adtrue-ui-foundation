import type { Behavior } from "../core";
import { Calendar, formatDate, fromISO, parseDate, strings, toISO } from "../calendar";
import { restoreFocus } from "../focus";
import { float, onOutside, spriteUrl } from "../overlay";

/** Lang for date formatting: nearest [lang], defaulting to vi. */
export const langOf = (el: Element) => el.closest("[lang]")?.getAttribute("lang") || "vi";

/** Replace a native date input with a text input (display format) plus a hidden ISO input carrying the name. */
export function splitDateInput(input: HTMLInputElement, lang: string) {
  const name = input.getAttribute("name");
  const placeholder = input.getAttribute("placeholder");
  const hidden = document.createElement("input");
  hidden.type = "hidden";
  if (name) hidden.name = name;
  hidden.value = input.value;
  input.removeAttribute("name");
  input.type = "text";
  input.placeholder = lang.startsWith("vi") ? "dd/mm/yyyy" : "yyyy-mm-dd";
  input.value = formatDate(fromISO(hidden.value), lang);
  input.after(hidden);
  const set = (d: Date | null) => {
    hidden.value = d ? toISO(d) : "";
    input.value = formatDate(d, lang);
    input.removeAttribute("aria-invalid");
    hidden.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const onChange = () => {
    if (!input.value.trim()) return set(null);
    const d = parseDate(input.value, lang);
    if (d) set(d);
    else input.setAttribute("aria-invalid", "true");
  };
  input.addEventListener("change", onChange);
  /** Put the native date input back (for destroy / Drupal detach). */
  const restore = () => {
    input.removeEventListener("change", onChange);
    input.type = "date";
    input.value = hidden.value;
    if (name) input.setAttribute("name", name);
    if (placeholder === null) input.removeAttribute("placeholder");
    else input.setAttribute("placeholder", placeholder);
    hidden.remove();
  };
  return { hidden, set, get: () => fromISO(hidden.value), restore };
}

export function iconButton(cls: string, label: string, icon: string): HTMLButtonElement {
  const b = document.createElement("button");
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
    const value = splitDateInput(input, lang);
    const toggle = iconButton("at-datepicker__toggle", s.pick, "calendar_month");
    const pop = document.createElement("div");
    pop.className = "at-datepicker__popover";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", s.calendar);
    pop.hidden = true;
    el.append(toggle, pop);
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
      close(true);
    }, undefined, () => close(true));
    pop.append(cal.el);
    const open = () => {
      const f = start();
      cal.state = { month: new Date(f.getFullYear(), f.getMonth(), 1), focus: f, selected: value.get() };
      cal.render();
      pop.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      stopFloat = float(input, pop);
      cal.focusDay();
    };
    toggle.addEventListener("click", () => (pop.hidden ? open() : close(true)));
    const stopOutside = onOutside([el], () => !pop.hidden && close(false));
    return () => {
      stopOutside();
      close(false);
      toggle.remove();
      pop.remove();
      value.restore();
    };
  },
};
