import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import {
  LAST_OFFICIAL_BS_YEAR,
  MAX_BS_YEAR,
  InvalidDateError,
  NepaliDate,
  NepaliDateError,
  addMonths,
  differenceInMonths,
  differenceInYears,
  formatAd,
  formatBs,
  formatRelative,
  fromNow,
  getDefaultLocale,
  isToday,
  setDefaultLocale,
  type NepaliDatePlugin,
} from "../src";

const ZONE = "Asia/Kathmandu";
const poush2 = NepaliDate.fromBS("2083-09-02");
const now = new Date("2026-12-17T06:00:00Z");
const at = (text: string) => NepaliDate.fromBS(text);
const ad = (year: number, month: number, day: number) =>
  ({ calendar: "AD", date: { year, month, day } }) as const;

describe("month and year differences", () => {
  it("counts only complete months, in either direction", () => {
    expect(at("2083-09-02").differenceInMonths(at("2083-07-02"))).toBe(2);
    expect(at("2083-09-01").differenceInMonths(at("2083-07-02"))).toBe(1);
    expect(at("2083-07-02").differenceInMonths(at("2083-09-01"))).toBe(-1);
    expect(Object.is(at("2083-09-01").differenceInMonths(at("2083-09-02")), 0)).toBe(true);
    expect(Object.is(differenceInYears(at("2083-01-01"), at("2083-09-02")), 0)).toBe(true);
  });

  it("gives an age that changes on the birthday", () => {
    const birth = NepaliDate.fromBS("2050-09-02");
    expect(NepaliDate.fromBS("2083-09-01").differenceInYears(birth)).toBe(32);
    expect(poush2.differenceInYears(birth)).toBe(33);
  });

  it("uses the requested calendar and mirrors addMonths at short months", () => {
    expect(differenceInMonths(ad(2026, 2, 28), ad(2026, 1, 31))).toBe(1);
    expect(differenceInMonths(ad(2026, 2, 27), ad(2026, 1, 31))).toBe(0);
    expect(differenceInYears(ad(2025, 2, 28), ad(2024, 2, 29))).toBe(1);
    // The supported AD range ends mid-month, where addMonths itself would throw.
    expect(differenceInMonths(ad(2034, 4, 10), ad(2033, 12, 30))).toBe(3);
    for (let months = 0; months < 200; months += 1) {
      const start = { calendar: "BS", date: { year: 2060, month: 3, day: 32 } } as const;
      expect(differenceInMonths(addMonths(start, months), start)).toBe(months);
    }
    expect(() => differenceInMonths({ year: 2083, month: 1, day: 1 }, poush2)).toThrow(
      InvalidDateError,
    );
  });
});

describe("relative time", () => {
  it.each([
    [0, "today", "आज"],
    [-1, "yesterday", "हिजो"],
    [1, "tomorrow", "भोलि"],
    [-6, "6 days ago", undefined],
    [-7, "last week", undefined],
    [-15, "2 weeks ago", undefined],
    [-65, "2 months ago", undefined],
    [800, "in 2 years", undefined],
  ])("describes a distance of %i days", (days, en, ne) => {
    const date = poush2.addDays(days);
    expect(date.fromNow(ZONE, { now, locale: "en" })).toBe(en);
    expect(date.from(poush2)).toBe(en);
    if (ne) expect(date.fromNow(ZONE, { now, locale: "ne" })).toBe(ne);
  });

  it("reverses direction and respects the numbering system", () => {
    const earlier = poush2.addDays(-3);
    expect(earlier.toNow(ZONE, { now })).toBe("in 3 days");
    expect(earlier.to(poush2)).toBe("in 3 days");
    expect(formatRelative(earlier, poush2, { locale: "ne" })).toContain("३");
    expect(formatRelative(earlier, poush2, { locale: "ne", numberingSystem: "latn" })).toContain(
      "3",
    );
    expect(fromNow({ year: 2026, month: 12, day: 18 }, ZONE, { now, calendar: "AD" })).toBe(
      "tomorrow",
    );
  });

  it("knows today per time zone and past the end of the calendar", () => {
    const late = new Date("2026-12-17T18:30:00Z");
    expect(poush2.isToday("UTC", late)).toBe(true);
    expect(poush2.isToday(ZONE, late)).toBe(false);
    expect(isToday({ year: 2026, month: 12, day: 17 }, ZONE, { calendar: "AD", now })).toBe(true);
    expect(poush2.isToday(ZONE, new Date("2050-01-01"))).toBe(false);
    expect(() => poush2.isToday("Mars/Olympus", now)).toThrow(InvalidDateError);
  });
});

describe("default locale", () => {
  afterEach(() => setDefaultLocale("en"));

  it("applies where no locale is passed and rejects unknown codes", () => {
    setDefaultLocale("ne");
    expect(getDefaultLocale()).toBe("ne");
    expect(formatBs(poush2.bs, "D MMMM")).toBe("२ पुस");
    expect(formatAd(poush2.ad, "MMMM", { locale: "en" })).toBe("December");
    expect(poush2.fromNow(ZONE, { now })).toBe("आज");
    expect(() => setDefaultLocale("np" as never)).toThrow(NepaliDateError);
    expect(getDefaultLocale()).toBe("ne");
  });
});

declare module "../src/nepali-date" {
  interface NepaliDate {
    fiscalYear(): string;
  }
}

describe("plugins", () => {
  it("adds typed methods once", () => {
    const plugin = vi.fn<NepaliDatePlugin>((target) => {
      target.prototype.fiscalYear = function () {
        const start = this.bs.month >= 4 ? this.bs.year : this.bs.year - 1;
        return `${start}/${String((start + 1) % 100).padStart(2, "0")}`;
      };
    });
    expect(NepaliDate.extend(plugin).extend(plugin)).toBe(NepaliDate);
    expect(plugin).toHaveBeenCalledOnce();
    expect(poush2.fiscalYear()).toBe("2083/84");
    expect(poush2.addMonths(-6).fiscalYear()).toBe("2082/83");
    expectTypeOf(poush2.fiscalYear).returns.toBeString();
  });
});

it("tells official years from projections", () => {
  expect([LAST_OFFICIAL_BS_YEAR, MAX_BS_YEAR]).toEqual([2083, 2090]);
});
