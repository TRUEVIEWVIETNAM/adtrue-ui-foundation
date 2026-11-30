import type { Behavior } from "../core";
import { addDays, addMonths, Calendar, strings } from "../calendar";
import { restoreFocus } from "../focus";
import { float, onOutside } from "../overlay";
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
    const from = splitDateInput(fromIn, lang);
    const to = splitDateInput(toIn, lang);
    const toggle = iconButton("at-daterange__toggle", s.pickRange, "calendar_month");
    const pop = document.createElement("div");
    pop.className = "at-daterange__popover";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", s.pickRange);
    pop.hidden = true;
    const presets = document.createElement("div");
    presets.className = "at-daterange__presets";
    const cals = document.createElement("div");
    cals.className = "at-daterange__calendars";
    pop.append(presets, cals);
    el.append(toggle, pop);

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
    const commit = () => {
      from.set(a);
      to.set(b);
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
    const first: Calendar = new Calendar(lang, { month: today(), focus: today() }, pick, (f) => onMove(f, 0), () => close(true));
    const second: Calendar = new Calendar(lang, { month: addMonths(today(), 1), focus: addMonths(today(), 1) }, pick, (f) => onMove(f, 1), () => close(true));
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
      btn.className = "at-btn at-btn--ghost at-btn--sm at-daterange__preset";
      btn.textContent = label;
      btn.addEventListener("click", () => {
        [a, b] = ranges[i]();
        commit();
        close(true);
      });
      presets.append(btn);
    });
    const open = () => {
      a = from.get();
      b = to.get();
      const f = a ?? today();
      first.state = { month: new Date(f.getFullYear(), f.getMonth(), 1), focus: f, from: a, to: b };
      second.state = { month: new Date(f.getFullYear(), f.getMonth() + 1, 1), focus: new Date(f.getFullYear(), f.getMonth() + 1, 1), from: a, to: b };
      first.render();
      second.render();
      pop.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      stopFloat = float(toggle, pop, "bottom-end");
      first.focusDay();
    };
    toggle.addEventListener("click", () => (pop.hidden ? open() : close(true)));
    const stopOutside = onOutside([el], () => !pop.hidden && close(false));
    return () => {
      stopOutside();
      close(false);
      toggle.remove();
      pop.remove();
      from.restore();
      to.restore();
    };
  },
};
