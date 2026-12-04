// Date adapter for the Chart.js time axis (spec 2026-12-04-transcoder-feedback-1.8 §5).
// Every instant is built with new Date(y, m, d, …) (local time), so the tests pass in any time zone.
import { describe, expect, it } from "vitest";
import { adtrueDateAdapter as a } from "../src/chart-date";

const t = (y: number, m: number, d: number, h = 0, mi = 0, s = 0, ms = 0) => new Date(y, m - 1, d, h, mi, s, ms).getTime();

describe("adtrueDateAdapter", () => {
  it("parse: numbers, Date, ISO strings; null for garbage", () => {
    expect(a.parse(1700000000000)).toBe(1700000000000);
    expect(a.parse(new Date(t(2026, 12, 4)))).toBe(t(2026, 12, 4));
    expect(a.parse("2026-12-04T14:30:00")).toBe(t(2026, 12, 4, 14, 30));
    // A date-only ISO string is local midnight (like date-fns parseISO), not UTC midnight.
    expect(a.parse("2026-12-01")).toBe(t(2026, 12, 1));
    expect(a.parse("abc")).toBeNull();
    expect(a.parse(null)).toBeNull();
  });

  it("add: clamps to the end of the month, quarters are 3 months", () => {
    expect(a.add(t(2026, 1, 31), 1, "month")).toBe(t(2026, 2, 28));
    expect(a.add(t(2026, 1, 15), 1, "quarter")).toBe(t(2026, 4, 15));
    expect(a.add(t(2026, 12, 4, 23), 2, "hour")).toBe(t(2026, 12, 5, 1));
    expect(a.add(t(2026, 12, 31), 1, "day")).toBe(t(2027, 1, 1));
    expect(a.add(t(2026, 12, 4), 1, "week")).toBe(t(2026, 12, 11));
    expect(a.add(t(2024, 2, 29), 1, "year")).toBe(t(2025, 2, 28));
  });

  it("diff: whole units, rounded toward zero", () => {
    expect(a.diff(t(2026, 3, 15), t(2026, 3, 1), "week")).toBe(2);
    expect(a.diff(t(2026, 3, 15), t(2026, 1, 10), "month")).toBe(2);
    expect(a.diff(t(2026, 12, 31), t(2026, 1, 1), "year")).toBe(0);
    expect(a.diff(t(2026, 12, 4, 14, 30), t(2026, 12, 4, 12), "hour")).toBe(2);
    expect(a.diff(t(2026, 1, 1), t(2026, 3, 15), "month")).toBe(-2);
  });

  it("startOf / endOf", () => {
    const fri = t(2026, 12, 4, 14, 30, 5, 7);
    expect(a.startOf(fri, "isoWeek")).toBe(t(2026, 11, 30));
    expect(a.startOf(fri, "week")).toBe(t(2026, 11, 29));
    expect(a.startOf(fri, "month")).toBe(t(2026, 12, 1));
    expect(a.startOf(fri, "quarter")).toBe(t(2026, 10, 1));
    expect(a.startOf(fri, "year")).toBe(t(2026, 1, 1));
    expect(a.startOf(fri, "hour")).toBe(t(2026, 12, 4, 14));
    expect(a.endOf(fri, "day")).toBe(t(2026, 12, 4, 23, 59, 59, 999));
    expect(a.endOf(fri, "month")).toBe(t(2026, 12, 31, 23, 59, 59, 999));
  });

  it("format: unit names give vi-VN labels", () => {
    const x = t(2026, 12, 4, 14, 30, 5);
    expect(a.format(x, "second")).toBe("14:30:05");
    expect(a.format(x, "hour")).toBe("14:30");
    expect(a.format(x, "day")).toBe("04/12");
    expect(a.format(x, "month")).toBe("12/2026");
    expect(a.format(x, "quarter")).toBe("Q4/2026");
    expect(a.format(x, "year")).toBe("2026");
    expect(a.format(x, "datetime")).toBe("04/12/2026 14:30");
    expect(a.format(x, "MMM d, yyyy")).toBe("04/12/2026 14:30");
  });

  it("formats() names every unit", () => {
    expect(Object.keys(a.formats()).sort()).toEqual(["datetime", "day", "hour", "millisecond", "minute", "month", "quarter", "second", "week", "year"]);
  });
});
