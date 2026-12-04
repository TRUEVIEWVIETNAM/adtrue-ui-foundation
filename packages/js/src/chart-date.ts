// Date adapter for the Chart.js time axis (spec 2026-12-04-transcoder-feedback-1.8 §5): native Date in local time,
// labels from Intl vi-VN. `format` takes a unit name (what `formats()` returns), not a date-fns / moment pattern.
import { _adapters } from "chart.js";

type Unit = "millisecond" | "second" | "minute" | "hour" | "day" | "week" | "month" | "quarter" | "year";

const MS: Partial<Record<Unit, number>> = { millisecond: 1, second: 1e3, minute: 6e4, hour: 36e5, day: 864e5, week: 6048e5 };
const UNITS: (Unit | "datetime")[] = ["datetime", "millisecond", "second", "minute", "hour", "day", "week", "month", "quarter", "year"];

const two = { hour12: false, hour: "2-digit", minute: "2-digit" } as const;
const fmt = {
  second: new Intl.DateTimeFormat("vi-VN", { ...two, second: "2-digit" }),
  minute: new Intl.DateTimeFormat("vi-VN", two),
  date: new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }),
};

/** dd, mm, yyyy of `d` (ICU builds differ on the separator of vi-VN, so the parts are joined with "/" here). */
function dmy(d: Date) {
  const parts = Object.fromEntries(fmt.date.formatToParts(d).map((p) => [p.type, p.value]));
  return { dd: parts.day, mm: parts.month, yyyy: parts.year };
}

/** Adds whole months, clamping the day to the end of the target month (31/01 + 1 month = 28/02). */
function addMonths(time: number, n: number): number {
  const d = new Date(time);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return d.getTime();
}

/** Whole months from b to a, rounded toward zero. */
function monthsBetween(a: number, b: number): number {
  const da = new Date(a);
  const db = new Date(b);
  let m = (da.getFullYear() - db.getFullYear()) * 12 + (da.getMonth() - db.getMonth());
  if (m > 0 && addMonths(b, m) > a) m--;
  if (m < 0 && addMonths(b, m) < a) m++;
  return m;
}

export const adtrueDateAdapter = {
  formats(): Record<Unit | "datetime", string> {
    return Object.fromEntries(UNITS.map((u) => [u, u])) as Record<Unit | "datetime", string>;
  },

  parse(value: unknown): number | null {
    if (value === null || value === undefined || value === "") return null;
    // "2026-12-01" is local midnight (as date-fns parseISO reads it); new Date() would take it as UTC midnight.
    const day = typeof value === "string" ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value) : null;
    if (day) return new Date(+day[1], +day[2] - 1, +day[3]).getTime();
    const t = typeof value === "number" ? value : value instanceof Date ? value.getTime() : typeof value === "string" ? new Date(value).getTime() : NaN;
    return Number.isFinite(t) ? t : null;
  },

  format(time: number, format: string): string {
    const d = new Date(time);
    switch (format) {
      case "millisecond":
      case "second":
        return fmt.second.format(d);
      case "minute":
      case "hour":
        return fmt.minute.format(d);
      case "day":
      case "week": {
        const { dd, mm } = dmy(d);
        return `${dd}/${mm}`;
      }
      case "month": {
        const { mm, yyyy } = dmy(d);
        return `${mm}/${yyyy}`;
      }
      case "quarter":
        return `Q${Math.floor(d.getMonth() / 3) + 1}/${d.getFullYear()}`;
      case "year":
        return String(d.getFullYear());
      default: {
        const { dd, mm, yyyy } = dmy(d);
        return `${dd}/${mm}/${yyyy} ${fmt.minute.format(d)}`;
      }
    }
  },

  add(time: number, amount: number, unit: Unit): number {
    if (unit === "month") return addMonths(time, amount);
    if (unit === "quarter") return addMonths(time, amount * 3);
    if (unit === "year") return addMonths(time, amount * 12);
    if (unit === "day" || unit === "week") {
      // Calendar days, so a DST change in the viewer's zone does not shift the time of day.
      const d = new Date(time);
      d.setDate(d.getDate() + amount * (unit === "week" ? 7 : 1));
      return d.getTime();
    }
    return time + amount * (MS[unit] ?? 1);
  },

  diff(a: number, b: number, unit: Unit): number {
    if (unit === "month") return monthsBetween(a, b);
    if (unit === "quarter") return Math.trunc(monthsBetween(a, b) / 3);
    if (unit === "year") return Math.trunc(monthsBetween(a, b) / 12);
    if (unit === "day" || unit === "week") {
      // Calendar days: read the local wall-clock time as UTC so a DST change does not eat an hour.
      const wall = (t: number) => {
        const d = new Date(t);
        return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds());
      };
      return Math.trunc((wall(a) - wall(b)) / (MS[unit] ?? 1));
    }
    return Math.trunc((a - b) / (MS[unit] ?? 1));
  },

  startOf(time: number, unit: Unit | "isoWeek", weekday?: number | boolean): number {
    const d = new Date(time);
    switch (unit) {
      case "second":
        d.setMilliseconds(0);
        break;
      case "minute":
        d.setSeconds(0, 0);
        break;
      case "hour":
        d.setMinutes(0, 0, 0);
        break;
      case "day":
        d.setHours(0, 0, 0, 0);
        break;
      case "week":
      case "isoWeek": {
        // "week" starts on Sunday; "isoWeek" on the ISO weekday given (1 = Monday … 7 = Sunday; default Monday).
        const first = unit === "week" ? 0 : typeof weekday === "number" ? weekday % 7 : 1;
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - ((d.getDay() - first + 7) % 7));
        break;
      }
      case "month":
        d.setHours(0, 0, 0, 0);
        d.setDate(1);
        break;
      case "quarter":
        d.setHours(0, 0, 0, 0);
        d.setMonth(d.getMonth() - (d.getMonth() % 3), 1);
        break;
      case "year":
        d.setHours(0, 0, 0, 0);
        d.setMonth(0, 1);
        break;
    }
    return d.getTime();
  },

  endOf(time: number, unit: Unit): number {
    if (unit === "millisecond") return time;
    const start = adtrueDateAdapter.startOf(time, unit);
    return adtrueDateAdapter.add(start, 1, unit) - 1;
  },
};

/** Installs the adapter into Chart.js (the chart.js module this file imports) unless a real one (date-fns, luxon…) is there. */
export function installDateAdapter(): void {
  const date = _adapters._date as unknown as { prototype: { formats: () => unknown }; override: (m: object) => void };
  try {
    date.prototype.formats.call({});
    return;
  } catch {
    date.override(adtrueDateAdapter);
  }
}
