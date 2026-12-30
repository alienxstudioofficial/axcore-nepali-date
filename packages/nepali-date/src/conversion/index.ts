import { InvalidDateError } from "../errors";
import {
  BS_ANCHOR_SERIAL,
  bsSerial,
  civilFromDays,
  daysFromCivil,
  serialToBs,
} from "../internal/calendar";
import { parseAdDate, parseBsDate } from "../parsing";
import type { BikramSambatDate, GregorianDate, ParseOptions, ResolvedDate } from "../types";
import { assertValidAdDate, assertValidBsDate } from "../validation";

export type BsInput = BikramSambatDate | string;
export type AdInput = GregorianDate | string;

/**
 * Converts an AD date to BS. Throws when the date is invalid or outside the supported range.
 * @example adToBs("2026-12-17") // { year: 2083, month: 9, day: 2 }
 */
export function adToBs(input: AdInput, options: ParseOptions = {}): BikramSambatDate {
  const date = typeof input === "string" ? parseAdDate(input, options) : input;
  assertValidAdDate(date);
  return Object.freeze(
    serialToBs(daysFromCivil(date.year, date.month, date.day) - BS_ANCHOR_SERIAL),
  );
}

/**
 * Converts a BS date to AD. Throws when the date is invalid or outside the supported range.
 * @example bsToAd({ year: 2083, month: 9, day: 2 }) // { year: 2026, month: 12, day: 17 }
 */
export function bsToAd(input: BsInput, options: ParseOptions = {}): GregorianDate {
  const date = typeof input === "string" ? parseBsDate(input, options) : input;
  assertValidBsDate(date);
  return Object.freeze(civilFromDays(BS_ANCHOR_SERIAL + bsSerial(date)));
}

/** Returns both representations of one day. */
export function toResolvedDate(input: BsInput | AdInput, calendar: "BS" | "AD"): ResolvedDate {
  if (calendar === "BS") {
    const bs = typeof input === "string" ? parseBsDate(input) : input;
    return { bs, ad: bsToAd(bs) };
  }
  if (calendar === "AD") {
    const ad = typeof input === "string" ? parseAdDate(input) : input;
    return { bs: adToBs(ad), ad };
  }
  throw new InvalidDateError('Calendar is required; pass "BS" or "AD"');
}

export function bsToIso(date: BikramSambatDate): string {
  assertValidBsDate(date);
  return `${String(date.year).padStart(4, "0")}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
}

export function adToIso(date: GregorianDate): string {
  assertValidAdDate(date);
  return `${String(date.year).padStart(4, "0")}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
}
