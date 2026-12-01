import { controllers, emit, type Behavior } from "../core";
import { pickerPopover } from "../picker";
import { spriteUrl } from "../overlay";
import { langOf, splitInput, type ValueCodec } from "./datepicker";

const pad = (n: number) => String(n).padStart(2, "0");
const make = (y: number, m: number) => (m >= 1 && m <= 12 && y >= 1000 ? `${y}-${pad(m)}` : null);

export const monthCodec: ValueCodec<string> = {
  native: "month",
  placeholder: (lang) => (lang.startsWith("vi") ? "mm/yyyy" : "yyyy-mm"),
  fromISO: (s) => {
    const m = /^(\d{4})-(\d{2})$/.exec(s);
    return m ? make(+m[1], +m[2]) : null;
  },
  toISO: (v) => v,
  format: (v, lang) => {
    if (!v) return "";
    const [y, m] = v.split("-");
    return lang.startsWith("vi") ? `${m}/${y}` : v;
  },
  parse: (text, lang) => {
    const t = text.trim();
    const vi = /^(\d{1,2})\/(\d{4})$/.exec(t);
    if (lang.startsWith("vi") && vi) return make(+vi[2], +vi[1]);
    const iso = /^(\d{4})-(\d{1,2})$/.exec(t);
    return iso ? make(+iso[1], +iso[2]) : null;
  },
};

/** Month picker: mm/yyyy text with a 12-month grid popover; submits yyyy-mm. */
export const monthpicker: Behavior = {
  name: "monthpicker",
  selector: "[data-at-monthpicker]",
  attach(el) {
    const input = el.querySelector<HTMLInputElement>(".at-monthpicker__input");
    if (!input) return;
    const lang = langOf(el);
    const vi = lang.startsWith("vi");
    const changed = (v: string | null) => emit(el, "at:change", { value: v ?? "" });
    const value = splitInput(input, lang, monthCodec, changed);
    const names = Array.from({ length: 12 }, (_, i) => (vi ? `Tháng ${i + 1}` : new Date(2000, i, 1).toLocaleString(lang, { month: "short" })));
    const icon = (n: string) => `<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="${spriteUrl()}#at-icon-${n}"/></svg>`;
    let year = new Date().getFullYear();
    const grid = document.createElement("div");
    grid.className = "at-monthpicker__panel";
    const render = () => {
      const selected = value.get();
      grid.innerHTML = "";
      const head = document.createElement("div");
      head.className = "at-monthpicker__head";
      const nav = (dir: -1 | 1) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "at-icon-btn at-icon-btn--subtle at-icon-btn--sm";
        b.dataset.year = String(dir);
        b.setAttribute("aria-label", dir < 0 ? (vi ? "Năm trước" : "Previous year") : vi ? "Năm sau" : "Next year");
        b.innerHTML = icon(dir < 0 ? "chevron-left" : "chevron-right");
        return b;
      };
      const title = document.createElement("span");
      title.className = "at-monthpicker__year";
      title.setAttribute("aria-live", "polite");
      title.textContent = String(year);
      head.append(nav(-1), title, nav(1));
      const months = document.createElement("div");
      months.className = "at-monthpicker__months";
      names.forEach((label, i) => {
        const iso = `${year}-${pad(i + 1)}`;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "at-monthpicker__month";
        b.dataset.value = iso;
        b.textContent = label;
        b.setAttribute("aria-label", `${label} ${year}`);
        b.setAttribute("aria-pressed", String(iso === selected));
        months.append(b);
      });
      grid.append(head, months);
    };
    const popover = pickerPopover(el, input, "at-monthpicker", { pick: vi ? "Chọn tháng" : "Pick a month", dialog: vi ? "Chọn tháng" : "Months" }, "calendar-month", (moveFocus) => {
      year = Number(value.get()?.slice(0, 4)) || new Date().getFullYear();
      render();
      if (moveFocus) (grid.querySelector<HTMLElement>('[aria-pressed="true"]') ?? grid.querySelector<HTMLElement>(".at-monthpicker__month"))?.focus();
    });
    popover.pop.append(grid);
    const onClick = (e: Event) => {
      const t = e.target as Element;
      const step = t.closest<HTMLElement>("[data-year]");
      if (step) {
        year += Number(step.dataset.year);
        render();
        grid.querySelector<HTMLElement>(`[data-year="${step.dataset.year}"]`)?.focus();
        return;
      }
      const month = t.closest<HTMLElement>(".at-monthpicker__month");
      if (!month) return;
      value.set(month.dataset.value!);
      changed(month.dataset.value!);
      popover.close(true);
    };
    grid.addEventListener("click", onClick);
    controllers.set(el, { setValue: (v) => value.set(monthCodec.fromISO(String(v ?? ""))) });
    return () => {
      controllers.delete(el);
      grid.removeEventListener("click", onClick);
      popover.destroy();
      value.restore();
    };
  },
};
