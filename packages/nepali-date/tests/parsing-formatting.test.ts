import { describe, expect, it } from "vitest";
import {
  InvalidCalendarError,
  InvalidDateError,
  InvalidFormatError,
  adToBs,
  formatAd,
  formatBs,
  parseAdDate,
  parseBsDate,
  parseDate,
  toEnglishNumerals,
  toNepaliNumerals,
} from "../src";

describe("parsing", () => {
  it.each(["2083-09-02", "2083/09/02", "2083.09.02", "2083-9-2", "२०८३-०९-०२", "२०८३/०९/०२"])(
    "parses the documented BS form %s",
    (input) => expect(parseBsDate(input)).toEqual({ year: 2083, month: 9, day: 2 }),
  );

  it("distinguishes strict and permissive modes", () => {
    expect(() => parseBsDate("2083-9-2", { mode: "strict" })).toThrow(InvalidDateError);
    expect(parseBsDate("2083-09-02", { mode: "strict" })).toEqual({ year: 2083, month: 9, day: 2 });
    expect(() => parseBsDate("2083-09/02")).toThrow(/Expected BS date/);
    expect(() => parseBsDate("not a date")).toThrow(InvalidDateError);
    expect(() => parseAdDate("2026-02-29")).toThrow(/28 days/);
  });

  it("requires an explicit calendar for ambiguous values", () => {
    expect(() => parseDate("2026-12-17")).toThrow(InvalidCalendarError);
    expect(parseDate("2083-01-01", { calendar: "BS" })).toEqual({
      calendar: "BS",
      date: { year: 2083, month: 1, day: 1 },
    });
    expect(parseDate("1918-04-13")).toEqual({
      calendar: "AD",
      date: { year: 1918, month: 4, day: 13 },
    });
  });
});

describe("formatting and numerals", () => {
  it("formats localized names independently from the active calendar", () => {
    expect(formatBs({ year: 2083, month: 9, day: 2 }, "dddd, DD MMMM YYYY", { locale: "ne" })).toBe(
      "बिहिबार, ०२ पुस २०८३",
    );
    expect(formatBs({ year: 2083, month: 9, day: 2 }, "ddd D MMM YY", { locale: "en" })).toBe(
      "Thu 2 Pou 83",
    );
    expect(formatAd({ year: 2026, month: 12, day: 17 }, "MMMM DD, YYYY", { locale: "en" })).toBe(
      "December 17, 2026",
    );
    expect(
      formatAd({ year: 2026, month: 12, day: 17 }, "dddd [at] DD MMMM YYYY", {
        locale: "en",
        numberingSystem: "deva",
      }),
    ).toBe("Thursday at १७ December २०२६");
    expect(formatAd({ year: 2026, month: 12, day: 17 }, "dddd, D MMMM", { locale: "ne" })).toBe(
      "बिहिबार, १७ डिसेम्बर",
    );
  });

  it.each(["en", "ne"] as const)("gives every short month its own %s name", (locale) => {
    const short = (month: number) => formatBs({ year: 2083, month, day: 1 }, "MMM", { locale });
    expect(new Set(Array.from({ length: 12 }, (_, index) => short(index + 1))).size).toBe(12);
  });

  it("rejects unknown alphabetic tokens", () => {
    expect(() => formatBs({ year: 2083, month: 1, day: 1 }, "YYYY nope")).toThrow(
      InvalidFormatError,
    );
  });

  it("converts digits and leaves unrelated text and punctuation untouched", () => {
    expect(toNepaliNumerals("2083-09-02, total 12.5%")).toBe("२०८३-०९-०२, total १२.५%");
    expect(toEnglishNumerals("२०८३/०९/०२ — कात्तिक 2")).toBe("2083/09/02 — कात्तिक 2");
    expect(toNepaliNumerals(-42.25)).toBe("-४२.२५");
  });

  it("names the correct weekday for every supported day in both calendars", () => {
    const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const wrong: string[] = [];
    for (let time = Date.UTC(1918, 3, 13); time <= Date.UTC(2034, 3, 13); time += 86_400_000) {
      const day = new Date(time);
      const ad = {
        year: day.getUTCFullYear(),
        month: day.getUTCMonth() + 1,
        day: day.getUTCDate(),
      };
      const expected = names[day.getUTCDay()];
      if (formatAd(ad, "dddd") !== expected || formatBs(adToBs(ad), "dddd") !== expected)
        wrong.push(day.toISOString());
    }
    expect(wrong).toEqual([]);
  });
});
