const iso = (d: Date) => d.toISOString().slice(0, 10);

/**
 * Weeks shown for `month` ("YYYY-MM"): Monday first, 7 "YYYY-MM-DD" days each, only weeks holding a day of the month
 * (spec 2026-12-18-components-3d-design.md §1). Dates are computed in UTC, so the time zone never shifts a day.
 */
export function monthWeeks(month: string): string[][] {
  const [y, m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const last = new Date(Date.UTC(y, m, 0));
  const day = new Date(first);
  day.setUTCDate(1 - ((first.getUTCDay() + 6) % 7));
  const weeks: string[][] = [];
  while (day <= last) {
    const week: string[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(iso(day));
      day.setUTCDate(day.getUTCDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

/** "YYYY-MM" plus `by` months. */
export function addMonths(month: string, by: number): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
}
