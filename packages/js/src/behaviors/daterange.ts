import { controllers, emit, generated, isLocked, type Behavior } from "../core";
import { addDays, addMonths, Calendar, fromISO, strings, toISO } from "../calendar";
import { restoreFocus } from "../focus";
import { clickFromLabel, float, onOutside } from "../overlay";
import { iconButton, langOf, splitDateInput } from "./datepicker";

/** Date range picker: presets plus two linked calendars (one under 768px). */
export const daterange: Behavior = {
  name: "daterange",
  selector: "[data-at-daterange]",
  attach(el) {
    const fromIn = el.querySelector<HTMLInputElement>(".at-daterange__from");
    const toIn = el.querySelector<HTMLInputElement>(".at-daterange__to");
    if (!fromIn || !toIn) return;
    const lang = langOf(el);
    const s = strings(lang);
    const emitRange = () => emit(el, "at:change", { value: { from: from.get() ? toISO(from.get()!) : "", to: to.get() ? toISO(to.get()!) : "" } });
    const from = splitDateInput(fromIn, lang, () => emitRange());
    const to = splitDateInput(toIn, lang, () => emitRange());
    // Adopt toggle/popover rendered by a framework, or create them; presets and calendars are always generated inside.
    const toggle = el.querySelector<HTMLButtonElement>(":scope > .at-daterange__toggle") ?? iconButton("at-daterange__toggle", s.pickRange, "calendar-month");
    const pop = el.querySelector<HTMLElement>(":scope > .at-daterange__popover") ?? generated(document.createElement("div"));
    if (!pop.isConnected) {
      pop.className = "at-daterange__popover";
      pop.setAttribute("role", "dialog");
      pop.setAttribute("aria-label", s.pickRange);
      pop.hidden = true;
    }
    const presets = generated(document.createElement("div"));
    presets.className = "at-daterange__presets";
    const cals = generated(document.createElement("div"));
    cals.className = "at-daterange__calendars";
    pop.append(presets, cals);
    if (!toggle.isConnected) el.append(toggle);
    if (!pop.isConnected) el.append(pop);
    // With JS the two fields and the button look like one field (CSS); without JS they stay two labelled fields.
    el.setAttribute("data-state", "ready");

    const today = () => new Date(new Date().setHours(0, 0, 0, 0));
    let a: Date | null = from.get();
    let b: Date | null = to.get();
    let stopFloat: (() => void) | undefined;
    const close = (focus: boolean) => {
      pop.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      stopFloat?.();
      stopFloat = undefined;
      pop.removeAttribute("style");
      if (focus) restoreFocus(toggle);
    };
    const commit = (quiet = false) => {
      from.set(a);
      to.set(b);
      if (!quiet) emitRange();
    };
    const pick = (d: Date) => {
      if (!a || b) {
        a = d;
        b = null;
      } else if (d < a) a = d;
      else b = d;
      sync(d);
      if (a && b) {
        commit();
        close(true);
      }
    };
    const onMove = (f: Date, which: number) => {
      const base = which === 0 ? f : addMonths(f, -1);
      first.state.month = new Date(base.getFullYear(), base.getMonth(), 1);
      second.state.month = new Date(base.getFullYear(), base.getMonth() + 1, 1);
      sync(f, which);
    };
    const first: Calendar = new Calendar(lang, { month: today(), focus: today() }, pick, (f) => onMove(f, 0), () => close(true), true);
    const second: Calendar = new Calendar(lang, { month: addMonths(today(), 1), focus: addMonths(today(), 1) }, pick, (f) => onMove(f, 1), () => close(true), true);
    cals.append(first.el, second.el);
    const sync = (focus?: Date, which = 0) => {
      for (const [i, c] of [first, second].entries()) {
        c.state.from = a;
        c.state.to = b;
        if (focus && i === which) c.state.focus = focus;
        c.render();
      }
    };
    const ranges: (() => [Date, Date])[] = [
      () => [today(), today()],
      () => [addDays(today(), -6), today()],
      () => [addDays(today(), -29), today()],
      () => {
        const t = today();
        return [new Date(t.getFullYear(), t.getMonth(), 1), new Date(t.getFullYear(), t.getMonth() + 1, 0)];
      },
    ];
    s.presets.forEach((label, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "at-btn at-btn--subtle at-btn--gray at-btn--sm at-daterange__preset";
      btn.textContent = label;
      btn.addEventListener("click", () => {
        [a, b] = ranges[i]();
        commit();
        close(true);
      });
      presets.append(btn);
    });
    const open = (moveFocus = true) => {
      if (isLocked(fromIn) || isLocked(toIn)) return;
      a = from.get();
      b = to.get();
      const f = a ?? today();
      first.state = { month: new Date(f.getFullYear(), f.getMonth(), 1), focus: f, from: a, to: b };
      second.state = { month: new Date(f.getFullYear(), f.getMonth() + 1, 1), focus: new Date(f.getFullYear(), f.getMonth() + 1, 1), from: a, to: b };
      first.render();
      second.render();
      pop.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      // Anchor the two-month calendar at the field's left edge: from the toggle at the end it ran off the left
      // side, under the sidebar (AdTRUE Cloud feedback 77).
      stopFloat ??= float(el, pop, "bottom-start");
      if (moveFocus) first.focusDay();
    };
    const onToggle = () => (pop.hidden ? open() : close(true));
    // A click in either field opens the calendars without moving focus; ArrowDown moves into them.
    const onFieldClick = (e: Event) => pop.hidden && !clickFromLabel(e.currentTarget as Element) && open(false);
    const onFieldKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowDown" || e.altKey) return;
      e.preventDefault();
      if (pop.hidden) open();
      else first.focusDay();
    };
    toggle.addEventListener("click", onToggle);
    for (const i of [fromIn, toIn]) {
      i.addEventListener("click", onFieldClick);
      i.addEventListener("keydown", onFieldKey);
    }
    const stopOutside = onOutside([el], () => !pop.hidden && close(false));
    controllers.set(el, {
      setValue(v) {
        const r = (v ?? {}) as { from?: string; to?: string };
        a = fromISO(r.from);
        b = fromISO(r.to);
        commit(true);
      },
    });
    return () => {
      el.removeAttribute("data-state");
      controllers.delete(el);
      stopOutside();
      close(false);
      toggle.removeEventListener("click", onToggle);
      for (const i of [fromIn, toIn]) {
        i.removeEventListener("click", onFieldClick);
        i.removeEventListener("keydown", onFieldKey);
      }
      presets.remove();
      cals.remove();
      if (toggle.hasAttribute("data-at-generated")) toggle.remove();
      if (pop.hasAttribute("data-at-generated")) pop.remove();
      from.restore();
      to.restore();
    };
  },
};
