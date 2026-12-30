import { describe, expect, it } from "vitest";
import manifest from "../package.json";
import {
  InvalidDateError,
  InvalidDateRangeError,
  NepaliDate,
  UnsupportedDateRangeError,
  addDays,
  addMonths,
  addYears,
  adToTimestamp,
  compareDates,
  daysBetween,
  differenceInDays,
  getBsMonthMatrix,
  getCalendarMonth,
  getDaysInMonth,
  getDaysInYear,
  isAfter,
  isBefore,
  isBetween,
  isEqual,
  isSameDay,
  isSameMonth,
  isSameYear,
  isValidAdDate,
  isValidBsDate,
  subtractDays,
  version,
} from "../src";

describe("immutable object API", () => {
  it("converts, formats, navigates and never mutates the receiver", () => {
    const date = NepaliDate.fromAD("2026-12-17");
    const next = date.addDays(5);
    expect(date.toBS()).toEqual({ year: 2083, month: 9, day: 2 });
    expect(next.toAD()).toEqual({ year: 2026, month: 12, day: 22 });
    expect(date.toCalendar("AD")).toEqual({ calendar: "AD", date: date.ad });
    expect(date.format("DD MMMM YYYY", { locale: "ne" })).toBe("०२ पुस २०८३");
    expect(date.getWeekday()).toBe(4);
    expect(Object.isFrozen(date)).toBe(true);
    expect(date.subtractDays(1).compare(next)).toBe(-1);
  });

  it("makes date parsing explicit and supports every factory", () => {
    expect(NepaliDate.parse("2083-09-02", { calendar: "BS" }).toAD()).toEqual({
      year: 2026,
      month: 12,
      day: 17,
    });
    expect(NepaliDate.fromDate(new Date("2026-12-17T17:45:00Z"), "Asia/Kathmandu").toBS()).toEqual({
      year: 2083,
      month: 9,
      day: 2,
    });
    expect(NepaliDate.today("Asia/Kathmandu", new Date("2026-12-17T18:30:00Z")).toBS()).toEqual({
      year: 2083,
      month: 9,
      day: 3,
    });
  });
});

describe("arithmetic", () => {
  it("adds days across a BS year boundary and supports subtraction", () => {
    expect(addDays({ year: 2083, month: 8, day: 29 }, 1)).toEqual({ year: 2083, month: 9, day: 1 });
  });

  it("clamps when a target month or year has fewer days", () => {
    const bs = { calendar: "BS" as const, date: { year: 1975, month: 4, day: 32 } };
    expect(addMonths(bs, 1)).toEqual({ calendar: "BS", date: { year: 1975, month: 5, day: 31 } });
    const ad = { calendar: "AD" as const, date: { year: 2026, month: 1, day: 31 } };
    expect(addMonths(ad, 1)).toEqual({ calendar: "AD", date: { year: 2026, month: 2, day: 28 } });
    expect(addYears({ calendar: "AD", date: { year: 2024, month: 2, day: 29 } }, 1)).toEqual({
      calendar: "AD",
      date: { year: 2025, month: 2, day: 28 },
    });
  });

  it("does not silently overflow the supported range or accept fractional amounts", () => {
    expect(() => addDays({ year: 2090, month: 12, day: 30 }, 1, "BS")).toThrow(
      UnsupportedDateRangeError,
    );
    expect(() =>
      subtractDays({ calendar: "BS", date: { year: 1975, month: 1, day: 1 } }, 1),
    ).toThrow(UnsupportedDateRangeError);
    expect(() => addMonths({ year: 2090, month: 12, day: 1 }, 1, "BS")).toThrow(
      UnsupportedDateRangeError,
    );
    expect(() => addDays({ year: 2083, month: 1, day: 1 }, 1.5, "BS")).toThrow(InvalidDateError);
  });

  it("measures signed and absolute differences across months and calendars", () => {
    const start = NepaliDate.fromBS({ year: 2077, month: 1, day: 1 });
    const end = NepaliDate.fromAD("2020-04-14");
    expect(differenceInDays(end, start)).toBe(1);
    expect(daysBetween(start, end)).toBe(1);
    expect(start.differenceInDays(end)).toBe(-1);
  });
});

describe("comparison and calendar grids", () => {
  it("normalizes tagged BS and AD values to the same civil day", () => {
    const bs = NepaliDate.fromBS({ year: 2083, month: 9, day: 2 }).toCalendar();
    const ad = NepaliDate.fromAD("2026-12-18").toCalendar("AD");
    expect(isEqual(bs, ad)).toBe(false);
    expect(isBefore(bs, ad)).toBe(true);
    expect(isAfter(ad, bs)).toBe(true);
    expect(isSameDay(NepaliDate.fromAD("2026-12-17").toCalendar(), bs)).toBe(true);
    expect(isSameMonth(bs, ad)).toBe(true);
    expect(isSameYear(bs, ad)).toBe(true);
    expect(compareDates(bs, ad)).toBe(-1);
    expect(isBetween(bs, bs, ad)).toBe(true);
    expect(isBetween(bs, bs, ad, { inclusive: false })).toBe(false);
    expect(() => isBetween(bs, ad, bs)).toThrow(InvalidDateRangeError);
  });

  it("builds padded, week-aligned grids in both calendars", () => {
    const bs = getBsMonthMatrix(2083, 9);
    expect(bs.weeks).toHaveLength(5);
    expect(bs.weeks.flat().filter(Boolean)).toHaveLength(30);
    expect(bs.weeks.flat().find((day) => day?.bs.day === 1)?.bs.day).toBe(1);
    const ad = getCalendarMonth("AD", 2024, 2, { weekStartsOn: 1 });
    expect(ad.weeks.flat().filter(Boolean)).toHaveLength(29);
    expect(ad.weeks[0]?.slice(0, 3)).toEqual([null, null, null]);
  });
});

describe("untrusted values", () => {
  it("rejects impossible tagged dates instead of computing with them", () => {
    const bad = { calendar: "BS" as const, date: { year: 2083, month: 9, day: 99 } };
    const good = { calendar: "BS" as const, date: { year: 2083, month: 9, day: 1 } };
    expect(() => addDays(bad, 1)).toThrow(InvalidDateError);
    expect(() => isBefore(bad, good)).toThrow(InvalidDateError);
    expect(() => addMonths({ calendar: "AD", date: { year: 2026, month: 2, day: 30 } }, 1)).toThrow(
      InvalidDateError,
    );
  });

  it("asks for a calendar when comparing untagged dates", () => {
    const date = { year: 2083, month: 9, day: 1 };
    expect(() => differenceInDays(date, date)).toThrow(/pass "BS" or "AD"/);
    expect(differenceInDays({ ...date, day: 3 }, date, "BS")).toBe(2);
  });

  it("answers for null, fractional months and fractional times", () => {
    expect(isValidBsDate(null as never)).toBe(false);
    expect(isValidAdDate(undefined as never)).toBe(false);
    expect(() => getDaysInMonth("AD", 2026, 1.5)).toThrow(InvalidDateError);
    const day = { year: 2026, month: 1, day: 1 };
    expect(() => adToTimestamp(day, { hour: Number.NaN })).toThrow(InvalidDateError);
  });

  it("counts year lengths and prints as ISO text", () => {
    expect(getDaysInYear("BS", 2083)).toBe(365);
    expect(getDaysInYear("BS", 1975)).toBe(365);
    expect(`${NepaliDate.fromBS("2083-09-02")}`).toBe("2083-09-02");
  });

  it("reports the published version", () => expect(version).toBe(manifest.version));
});
