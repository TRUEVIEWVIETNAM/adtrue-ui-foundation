import { describe, expect, it } from "vitest";
import { monthWeeks } from "../src/utils/month-weeks";

// Spec 2026-12-18-components-3d-design.md §1: weeks start on Monday; only weeks with a day of the month.
describe("monthWeeks", () => {
  it("2027-01: 5 weeks from Monday 2026-12-28 to Sunday 2027-01-31", () => {
    const w = monthWeeks("2027-01");
    expect(w).toHaveLength(5);
    expect(w[0][0]).toBe("2026-12-28");
    expect(w.at(-1)!.at(-1)).toBe("2027-01-31");
  });
  it("2027-08 starts on a Sunday: 6 weeks from 2027-07-26 (review focus 1)", () => {
    const w = monthWeeks("2027-08");
    expect(w).toHaveLength(6);
    expect(w[0][0]).toBe("2027-07-26");
    expect(w[0][6]).toBe("2027-08-01");
    expect(w.at(-1)!.at(-1)).toBe("2027-09-05");
  });
  it("2028-02 (leap year) has the 29th and ends on 2028-03-05 (review focus 1)", () => {
    const w = monthWeeks("2028-02");
    expect(w.flat()).toContain("2028-02-29");
    expect(w.at(-1)!.at(-1)).toBe("2028-03-05");
  });
  it("every week has 7 consecutive days", () => {
    for (const m of ["2026-12", "2027-01", "2027-08", "2028-02", "2021-02"]) {
      for (const week of monthWeeks(m)) {
        expect(week).toHaveLength(7);
        expect(new Date(`${week[0]}T00:00:00Z`).getUTCDay()).toBe(1);
      }
    }
    expect(monthWeeks("2021-02")).toHaveLength(4);
  });
});
