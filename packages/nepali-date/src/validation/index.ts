import { MAX_BS_YEAR, MIN_BS_YEAR, MONTHS_IN_YEAR } from "../constants";
import { InvalidDateError, UnsupportedDateRangeError } from "../errors";
import {
  bsMonthLength,
  daysInGregorianMonth,
  MAX_AD_SERIAL,
  MIN_AD_SERIAL,
  daysFromCivil,
} from "../internal/calendar";
import type { BikramSambatDate, GregorianDate } from "../types";

function componentsAreIntegers(date: { year: number; month: number; day: number }): boolean {
  // JavaScript callers can pass null; answer with a validation result, not a TypeError.
  return [date?.year, date?.month, date?.day].every(Number.isInteger);
}

export function isValidBsDate(date: BikramSambatDate): boolean {
  if (!componentsAreIntegers(date) || date.year < MIN_BS_YEAR || date.year > MAX_BS_YEAR)
    return false;
  if (date.month < 1 || date.month > MONTHS_IN_YEAR) return false;
  const monthLength = bsMonthLength(date.year, date.month);
  return date.day >= 1 && date.day <= monthLength;
}

export function isValidAdDate(date: GregorianDate): boolean {
  if (!componentsAreIntegers(date) || date.month < 1 || date.month > 12) return false;
  if (date.day < 1 || date.day > daysInGregorianMonth(date.year, date.month)) return false;
  const serial = daysFromCivil(date.year, date.month, date.day);
  return serial >= MIN_AD_SERIAL && serial <= MAX_AD_SERIAL;
}

export function assertValidBsDate(date: BikramSambatDate): asserts date is BikramSambatDate {
  if (!componentsAreIntegers(date))
    throw new InvalidDateError("BS date components must be integers", "BS");
  if (date.year < MIN_BS_YEAR || date.year > MAX_BS_YEAR) {
    throw new UnsupportedDateRangeError(
      `BS year ${date.year} is outside the supported range ${MIN_BS_YEAR}–${MAX_BS_YEAR}`,
      "BS",
    );
  }
  if (date.month < 1 || date.month > MONTHS_IN_YEAR) {
    throw new InvalidDateError(`BS month must be between 1 and 12; received ${date.month}`, "BS");
  }
  const monthLength = bsMonthLength(date.year, date.month);
  if (date.day < 1 || date.day > monthLength) {
    throw new InvalidDateError(
      `BS ${date.year}-${String(date.month).padStart(2, "0")} has ${monthLength} days; received day ${date.day}`,
      "BS",
    );
  }
}

export function assertValidAdDate(date: GregorianDate): asserts date is GregorianDate {
  if (!componentsAreIntegers(date))
    throw new InvalidDateError("AD date components must be integers", "AD");
  if (date.month < 1 || date.month > 12) {
    throw new InvalidDateError(`AD month must be between 1 and 12; received ${date.month}`, "AD");
  }
  const monthLength = daysInGregorianMonth(date.year, date.month);
  if (date.day < 1 || date.day > monthLength) {
    throw new InvalidDateError(
      `AD ${date.year}-${String(date.month).padStart(2, "0")} has ${monthLength} days; received day ${date.day}`,
      "AD",
    );
  }
  const serial = daysFromCivil(date.year, date.month, date.day);
  if (serial < MIN_AD_SERIAL || serial > MAX_AD_SERIAL) {
    throw new UnsupportedDateRangeError(
      `AD date is outside the supported BS ${MIN_BS_YEAR}–${MAX_BS_YEAR} conversion range`,
      "AD",
    );
  }
}
