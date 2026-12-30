import { describe, expect, it } from "vitest";
import {
  MAX_BS,
  MIN_BS,
  UnsupportedDateRangeError,
  adToBs,
  bsToIso,
  bsToAd,
  getDaysInMonth,
  isValidAdDate,
  isValidBsDate,
} from "../src";

const REFERENCE_ANCHORS = [
  [[1975, 1, 1], "1918-04-13"],
  [[2000, 1, 1], "1943-04-14"],
  // Boundaries inside BS 2026, 2027, 2035, 2039 and 2062, whose rows were once transcribed wrongly.
  [[2026, 12, 31], "1970-04-13"],
  [[2027, 2, 1], "1970-05-14"],
  [[2035, 2, 1], "1978-05-14"],
  [[2035, 10, 1], "1979-01-15"],
  [[2039, 12, 1], "1983-03-15"],
  [[2062, 2, 1], "2005-05-14"],
  [[2062, 3, 1], "2005-06-15"],
  [[2065, 2, 15], "2008-05-28"],
  [[2077, 1, 1], "2020-04-13"],
  [[2080, 1, 1], "2023-04-14"],
  [[2081, 1, 1], "2024-04-13"],
  [[2082, 1, 1], "2025-04-14"],
  [[2083, 1, 1], "2026-04-14"],
  [[2083, 9, 2], "2026-12-17"],
  [[2083, 12, 30], "2027-04-13"],
  [[2090, 12, 30], "2034-04-13"],
] as const;

describe("calendar conversion", () => {
  it.each(REFERENCE_ANCHORS)(
    "maps BS %j to independent reference %s",
    ([year, month, day], iso) => {
      const ad = bsToAd({ year, month, day });
      expect(bsToIso({ year, month, day })).toBe(
        `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      );
      expect(
        `${ad.year}-${String(ad.month).padStart(2, "0")}-${String(ad.day).padStart(2, "0")}`,
      ).toBe(iso);
      expect(adToBs(iso)).toEqual({ year, month, day });
    },
  );

  it("checks every supported date in both directions against sequential UTC civil days", () => {
    const first = bsToAd(MIN_BS);
    let expected = Date.UTC(first.year, first.month - 1, first.day);
    let count = 0;
    for (let year = MIN_BS.year; year <= MAX_BS.year; year += 1) {
      for (let month = 1; month <= 12; month += 1) {
        for (let day = 1; day <= getDaysInMonth("BS", year, month); day += 1) {
          const bs = { year, month, day };
          const ad = bsToAd(bs);
          const actual = Date.UTC(ad.year, ad.month - 1, ad.day);
          expect(actual).toBe(expected);
          expect(adToBs(ad)).toEqual(bs);
          expected += 86_400_000;
          count += 1;
        }
      }
    }
    expect(count).toBe(42_370);
  });

  it("defines consecutive, plausible years", () => {
    for (let year = 1975; year <= MAX_BS.year; year += 1) {
      let total = 0;
      for (let month = 1; month <= 12; month += 1) {
        const length = getDaysInMonth("BS", year, month);
        expect(length).toBeGreaterThanOrEqual(29);
        expect(length).toBeLessThanOrEqual(32);
        total += length;
      }
      expect([365, 366]).toContain(total);
    }
  });

  it("rejects invalid month lengths and dates instead of clamping", () => {
    expect(isValidBsDate({ year: 2083, month: 10, day: 29 })).toBe(true);
    expect(isValidBsDate({ year: 2083, month: 10, day: 30 })).toBe(false);
    expect(isValidBsDate({ year: 2091, month: 1, day: 1 })).toBe(false);
    expect(() => bsToAd({ year: 2083, month: 10, day: 30 })).toThrow(/has 29 days/);
    expect(() => adToBs("2034-04-14")).toThrow(UnsupportedDateRangeError);
    expect(isValidAdDate({ year: 1918, month: 4, day: 12 })).toBe(false);
    expect(isValidBsDate({ year: 2083.5, month: 1, day: 1 })).toBe(false);
  });
});
