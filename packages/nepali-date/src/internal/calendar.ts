import { MIN_BS_YEAR, MONTHS_IN_YEAR } from "../constants";
import { BS_MONTH_LENGTHS } from "../calendar-data";
import type { BikramSambatDate, GregorianDate, Weekday } from "../types";

// The PURE marks let bundlers drop the calendar table from apps that never convert a date.
export const BS_ANCHOR_SERIAL = /* @__PURE__ */ daysFromCivil(1918, 4, 13);

/** Days before each BS month, followed by the total. The table's shape is checked by the tests. */
export const BS_MONTH_OFFSETS: readonly number[] = /* @__PURE__ */ (() => {
  let total = 0;
  return [0, ...BS_MONTH_LENGTHS.flat().map((length) => (total += length))];
})();

export const BS_TOTAL_DAYS = /* @__PURE__ */ totalDays();
export const MIN_AD_SERIAL = BS_ANCHOR_SERIAL;
export const MAX_AD_SERIAL = /* @__PURE__ */ lastAdSerial();

function totalDays(): number {
  return BS_MONTH_OFFSETS.at(-1) ?? 0;
}

function lastAdSerial(): number {
  return BS_ANCHOR_SERIAL + BS_TOTAL_DAYS - 1;
}

export function floorDiv(a: number, b: number): number {
  return Math.floor(a / b);
}

/** Proleptic Gregorian civil date to a day number; never constructs a timestamp. */
export function daysFromCivil(year: number, month: number, day: number): number {
  const adjustedYear = year - (month <= 2 ? 1 : 0);
  const era = floorDiv(adjustedYear, 400);
  const yearOfEra = adjustedYear - era * 400;
  const shiftedMonth = month + (month > 2 ? -3 : 9);
  const dayOfYear = floorDiv(153 * shiftedMonth + 2, 5) + day - 1;
  const dayOfEra = yearOfEra * 365 + floorDiv(yearOfEra, 4) - floorDiv(yearOfEra, 100) + dayOfYear;
  return era * 146097 + dayOfEra - 719468;
}

export function civilFromDays(serial: number): GregorianDate {
  const z = serial + 719468;
  const era = floorDiv(z, 146097);
  const dayOfEra = z - era * 146097;
  const yearOfEra = floorDiv(
    dayOfEra - floorDiv(dayOfEra, 1460) + floorDiv(dayOfEra, 36524) - floorDiv(dayOfEra, 146096),
    365,
  );
  const year = yearOfEra + era * 400;
  const dayOfYear =
    dayOfEra - (365 * yearOfEra + floorDiv(yearOfEra, 4) - floorDiv(yearOfEra, 100));
  const monthPrime = floorDiv(5 * dayOfYear + 2, 153);
  const day = dayOfYear - floorDiv(153 * monthPrime + 2, 5) + 1;
  const month = monthPrime + (monthPrime < 10 ? 3 : -9);
  return { year: year + (month <= 2 ? 1 : 0), month, day };
}

export function weekdayFromSerial(serial: number): Weekday {
  // 1970-01-01 (civil serial 0) was Thursday.
  return ((((serial + 4) % 7) + 7) % 7) as Weekday;
}

export function bsMonthIndex(year: number, month: number): number {
  return (year - MIN_BS_YEAR) * MONTHS_IN_YEAR + month - 1;
}

/** Days in a BS month, or 0 when the month is outside the supported table. */
export function bsMonthLength(year: number, month: number): number {
  return BS_MONTH_LENGTHS[year - MIN_BS_YEAR]?.[month - 1] ?? 0;
}

export function bsSerial(date: BikramSambatDate): number {
  return (BS_MONTH_OFFSETS[bsMonthIndex(date.year, date.month)] ?? 0) + date.day - 1;
}

export function serialToBs(serial: number): BikramSambatDate {
  let low = 0;
  let high = BS_TOTAL_DAYS;
  while (low + 1 < high) {
    const middle = (low + high) >>> 1;
    if ((BS_MONTH_OFFSETS[middle] ?? BS_TOTAL_DAYS) <= serial) low = middle;
    else high = middle;
  }
  const yearIndex = Math.floor(low / MONTHS_IN_YEAR);
  const monthIndex = low % MONTHS_IN_YEAR;
  return {
    year: MIN_BS_YEAR + yearIndex,
    month: monthIndex + 1,
    day: serial - (BS_MONTH_OFFSETS[low] ?? serial) + 1,
  };
}

export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function daysInGregorianMonth(year: number, month: number): number {
  const lengths = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;
  return lengths[month - 1] ?? 0;
}
