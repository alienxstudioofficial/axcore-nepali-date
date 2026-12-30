import { describe, expect, it } from "vitest";
import {
  InvalidDateError,
  NepaliDateError,
  UnsupportedDateRangeError,
  adFromJSDate,
  adToJSDate,
  adToTimestamp,
  timestampToAd,
} from "../src";

describe("time-zone safety", () => {
  it("treats civil dates independently of ambient local time", () => {
    const instant = Date.parse("2026-12-17T18:30:00.000Z");
    expect(timestampToAd(instant, "UTC")).toEqual({ year: 2026, month: 12, day: 17 });
    expect(timestampToAd(instant, "Asia/Kathmandu")).toEqual({ year: 2026, month: 12, day: 18 });
    expect(adFromJSDate(new Date(instant), "America/Los_Angeles")).toEqual({
      year: 2026,
      month: 12,
      day: 17,
    });
  });

  it("round-trips an explicit zoned wall clock", () => {
    const date = { year: 2026, month: 12, day: 17 };
    const timestamp = adToTimestamp(date, { timeZone: "Asia/Kathmandu", hour: 9, minute: 15 });
    expect(timestamp).toBe(Date.parse("2026-12-17T03:30:00.000Z"));
    expect(timestampToAd(timestamp, "Asia/Kathmandu")).toEqual(date);
    expect(adToJSDate(date, { timeZone: "UTC" }).toISOString()).toBe("2026-12-17T12:00:00.000Z");
  });

  it("uses meaningful, catchable error types", () => {
    let error: unknown;
    try {
      timestampToAd(0, "Mars/Olympus");
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(InvalidDateError);
    expect(error).toBeInstanceOf(NepaliDateError);
    expect(() => adToTimestamp({ year: 2026, month: 12, day: 17 }, { hour: 24 })).toThrow(
      InvalidDateError,
    );
  });
});

it("names errors literally, so minified apps still log readable names", () => {
  expect(new UnsupportedDateRangeError("x").name).toBe("UnsupportedDateRangeError");
  expect(String(new InvalidDateError("x"))).toBe("InvalidDateError: x");
});
