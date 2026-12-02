import { spriteUrl } from "./overlay";

export const toISO = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fromISO = (s: string | null | undefined): Date | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? "");
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getMonth() === Number(m[2]) - 1 ? d : null;
};
export const formatDate = (d: Date | null, lang: string) =>
  !d ? "" : lang.startsWith("vi") ? `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}` : toISO(d);
export const parseDate = (s: string, lang: string): Date | null => {
  if (!lang.startsWith("vi")) return fromISO(s.trim());
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim());
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return d.getMonth() === Number(m[2]) - 1 ? d : null;
};
export const sameDay = (a: Date | null, b: Date | null) => !!a && !!b && toISO(a) === toISO(b);
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const addMonths = (d: Date, n: number) => {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
};
const today = () => {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
};

export const strings = (lang: string) =>
  lang.startsWith("vi")
    ? { weekdays: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"], prev: "Tháng trước", next: "Tháng sau", pick: "Chọn ngày", pickRange: "Chọn khoảng ngày", calendar: "Lịch", presets: ["Hôm nay", "7 ngày", "30 ngày", "Tháng này"] }
    : { weekdays: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"], prev: "Previous month", next: "Next month", pick: "Pick a date", pickRange: "Pick a date range", calendar: "Calendar", presets: ["Today", "7 days", "30 days", "This month"] };

export interface CalendarState {
  month: Date;
  focus: Date;
  selected?: Date | null;
  from?: Date | null;
  to?: Date | null;
}

/** One month grid (weeks start Monday). Re-renders itself; calls onPick for Enter/Space/click. */
export class Calendar {
  readonly el = document.createElement("div");
  constructor(
    private lang: string,
    public state: CalendarState,
    private onPick: (d: Date) => void,
    private onMove?: (focus: Date) => void,
    private onEscape?: () => void,
    /** Leave days of the neighbouring months as empty cells (two-month range picker: no day shows twice). */
    private readonly hideOutside = false,
  ) {
    this.el.className = "at-calendar";
    this.el.addEventListener("click", (e) => {
      const day = (e.target as Element).closest<HTMLElement>(".at-calendar__day");
      if (day) this.onPick(fromISO(day.dataset.date)!);
      const nav = (e.target as Element).closest<HTMLElement>("[data-nav]");
      if (nav) this.go(addMonths(this.state.focus, Number(nav.dataset.nav)), false);
    });
    this.el.addEventListener("keydown", (e) => this.key(e));
    this.render();
  }

  go(focus: Date, moveFocus = true): void {
    this.state.focus = focus;
    if (focus.getMonth() !== this.state.month.getMonth() || focus.getFullYear() !== this.state.month.getFullYear()) {
      this.state.month = new Date(focus.getFullYear(), focus.getMonth(), 1);
    }
    this.render();
    this.onMove?.(focus);
    if (moveFocus) this.focusDay();
  }

  focusDay(): void {
    this.el.querySelector<HTMLElement>(`[data-date="${toISO(this.state.focus)}"]`)?.focus();
  }

  private key(e: KeyboardEvent): void {
    if (!(e.target as Element).closest(".at-calendar__day")) {
      if (e.key === "Escape") this.onEscape?.();
      return;
    }
    const f = this.state.focus;
    const dow = (f.getDay() + 6) % 7;
    const map: Record<string, () => Date> = {
      ArrowLeft: () => addDays(f, -1),
      ArrowRight: () => addDays(f, 1),
      ArrowUp: () => addDays(f, -7),
      ArrowDown: () => addDays(f, 7),
      Home: () => addDays(f, -dow),
      End: () => addDays(f, 6 - dow),
      PageUp: () => addMonths(f, -1),
      PageDown: () => addMonths(f, 1),
    };
    if (map[e.key]) {
      e.preventDefault();
      this.go(map[e.key]());
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      this.onPick(f);
    } else if (e.key === "Escape") this.onEscape?.();
  }

  render(): void {
    // Keep keyboard focus across the innerHTML rewrite (day or month-nav button).
    const active = document.activeElement as HTMLElement | null;
    const hadFocus = !!active && this.el.contains(active);
    const nav = hadFocus ? active!.closest<HTMLElement>("[data-nav]")?.dataset.nav : undefined;
    this.draw();
    if (nav) this.el.querySelector<HTMLElement>(`[data-nav="${nav}"]`)?.focus();
    else if (hadFocus) this.focusDay();
  }

  private draw(): void {
    const s = strings(this.lang);
    const { month, focus, selected, from, to } = this.state;
    const title = new Intl.DateTimeFormat(this.lang, { month: "long", year: "numeric" }).format(month);
    const long = new Intl.DateTimeFormat(this.lang, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const sprite = spriteUrl();
    const icon = (n: string) => `<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="${sprite}#at-icon-${n}"/></svg>`;
    const start = addDays(month, -((month.getDay() + 6) % 7));
    const t = today();
    let rows = "";
    for (let w = 0; w < 6; w++) {
      rows += "<tr>";
      for (let d = 0; d < 7; d++) {
        const day = addDays(start, w * 7 + d);
        const iso = toISO(day);
        // Days of the neighbouring months never carry selection/range/today: that day has its own cell in its own month.
        const outside = day.getMonth() !== month.getMonth();
        if (outside && this.hideOutside) {
          rows += '<td role="gridcell"></td>';
          continue;
        }
        const ends = !outside && (sameDay(day, selected ?? null) || sameDay(day, from ?? null) || sameDay(day, to ?? null));
        const middle = !outside && from && to && day > from && day < to;
        const attrs = [
          `data-date="${iso}"`,
          `tabindex="${sameDay(day, focus) ? 0 : -1}"`,
          `aria-label="${long.format(day)}"`,
          ends ? "data-selected" : "",
          middle ? 'data-range="middle"' : ends && from && to ? `data-range="${sameDay(day, from) ? "start" : "end"}"` : "",
          !outside && sameDay(day, t) ? "data-today" : "",
          outside ? "data-outside" : "",
        ].join(" ");
        rows += `<td role="gridcell" aria-selected="${ends}"><button class="at-calendar__day" type="button" ${attrs}>${day.getDate()}</button></td>`;
      }
      rows += "</tr>";
    }
    this.el.innerHTML = `<div class="at-calendar__header"><p class="at-calendar__title" aria-live="polite">${title}</p><div class="at-calendar__nav"><button class="at-icon-btn at-icon-btn--sm" type="button" data-nav="-1" aria-label="${s.prev}">${icon("chevron-left")}</button><button class="at-icon-btn at-icon-btn--sm" type="button" data-nav="1" aria-label="${s.next}">${icon("chevron-right")}</button></div></div><table class="at-calendar__grid" role="grid" aria-label="${title}"><thead><tr>${s.weekdays.map((w) => `<th class="at-calendar__weekday" role="columnheader" scope="col">${w}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>`;
  }
}
