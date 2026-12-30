import { MAX_BS_YEAR, MIN_BS_YEAR, MONTHS_IN_YEAR } from "../constants";
import { InvalidDateError, UnsupportedDateRangeError } from "../errors";
import {
  BS_ANCHOR_SERIAL,
  BS_TOTAL_DAYS,
  bsMonthLength,
  bsSerial,
  civilFromDays,
  daysFromCivil,
  daysInGregorianMonth,
  MAX_AD_SERIAL,
  MIN_AD_SERIAL,
  serialToBs,
  weekdayFromSerial,
} from "../internal/calendar";
import type {
  BikramSambatDate,
  CalendarDate,
  CalendarDay,
  CalendarKind,
  GregorianDate,
  Weekday,
} from "../types";
import { assertValidAdDate, assertValidBsDate } from "../validation";

export interface NepaliDateLike {
  toCalendar(calendar?: CalendarKind): CalendarDate;
}
export type DateLike = BikramSambatDate | GregorianDate | CalendarDate | NepaliDateLike;
type PlainDate = BikramSambatDate | GregorianDate;

export function resolveCalendarDate(value: DateLike, calendar?: CalendarKind): CalendarDate {
  if ("toCalendar" in value && typeof value.toCalendar === "function")
    return value.toCalendar(calendar);
  if ("calendar" in value && (value.calendar === "BS" || value.calendar === "AD")) {
    if (value.calendar === "BS") assertValidBsDate(value.date);
    else assertValidAdDate(value.date);
    return value;
  }
  if (!calendar)
    throw new InvalidDateError(
      'Calendar is required for an untagged date value; pass "BS" or "AD", or { calendar, date }',
    );
  const date = value as PlainDate;
  if (calendar === "BS") {
    assertValidBsDate(date);
    return { calendar, date };
  }
  assertValidAdDate(date);
  return { calendar, date };
}

/** Days since the first supported day (BS 1975-01-01 = 0). */
export function toSerial(value: DateLike, calendar?: CalendarKind): number {
  const resolved = resolveCalendarDate(value, calendar);
  return resolved.calendar === "BS"
    ? bsSerial(resolved.date)
    : daysFromCivil(resolved.date.year, resolved.date.month, resolved.date.day) - BS_ANCHOR_SERIAL;
}

function fromSerial(serial: number, calendar: CalendarKind): CalendarDate {
  if (!Number.isInteger(serial) || serial < 0 || serial >= BS_TOTAL_DAYS) {
    throw new UnsupportedDateRangeError(
      `Date arithmetic crossed outside the supported BS ${MIN_BS_YEAR}–${MAX_BS_YEAR} range`,
    );
  }
  if (calendar === "BS") return { calendar, date: serialToBs(serial) };
  const ad = civilFromDays(BS_ANCHOR_SERIAL + serial);
  assertValidAdDate(ad);
  return { calendar, date: ad };
}

function assertInteger(amount: number, label: string): void {
  if (!Number.isSafeInteger(amount)) throw new InvalidDateError(`${label} must be a safe integer`);
}

/** Moves by days. Untagged objects are read as BS unless a calendar is passed. */
export function addDays(value: CalendarDate, amount: number): CalendarDate;
export function addDays<T extends PlainDate>(value: T, amount: number): T;
export function addDays<T extends PlainDate>(value: T, amount: number, calendar: CalendarKind): T;
export function addDays(
  value: DateLike,
  amount: number,
  calendar?: CalendarKind,
): CalendarDate | PlainDate {
  return applyAddDays(value, amount, calendar);
}

function applyAddDays(
  value: DateLike,
  amount: number,
  calendar?: CalendarKind,
): CalendarDate | PlainDate {
  assertInteger(amount, "Day amount");
  const resolved = resolveCalendarDate(value, calendar ?? "BS");
  const result = fromSerial(toSerial(resolved) + amount, resolved.calendar);
  return "calendar" in value ? result : result.date;
}

function addMonthsCore<C extends CalendarKind>(
  value: DateLike,
  amount: number,
  calendar: C,
): CalendarDate {
  assertInteger(amount, "Month amount");
  const resolved = resolveCalendarDate(value, calendar);
  const targetIndex = resolved.date.year * 12 + resolved.date.month - 1 + amount;
  const year = Math.floor(targetIndex / 12);
  const month = targetIndex - year * 12 + 1;
  if (resolved.calendar === "BS") {
    if (year < MIN_BS_YEAR || year > MAX_BS_YEAR)
      throw new UnsupportedDateRangeError(
        `BS month arithmetic is outside ${MIN_BS_YEAR}–${MAX_BS_YEAR}`,
      );
    const length = bsMonthLength(year, month);
    return { calendar: "BS", date: { year, month, day: Math.min(resolved.date.day, length) } };
  }
  assertValidAdDate({ year, month, day: 1 });
  const length = daysInGregorianMonth(year, month);
  const date = { year, month, day: Math.min(resolved.date.day, length) };
  assertValidAdDate(date);
  return { calendar: "AD", date };
}

/** Moves by months and clamps to the last day of a shorter month. Untagged objects default to BS. */
export function addMonths(value: CalendarDate, amount: number): CalendarDate;
export function addMonths<T extends PlainDate>(value: T, amount: number): T;
export function addMonths<T extends PlainDate>(value: T, amount: number, calendar: CalendarKind): T;
export function addMonths(
  value: DateLike,
  amount: number,
  calendar?: CalendarKind,
): CalendarDate | PlainDate {
  return applyAddMonths(value, amount, calendar);
}

function applyAddMonths(
  value: DateLike,
  amount: number,
  calendar?: CalendarKind,
): CalendarDate | PlainDate {
  const kind = calendar ?? ("calendar" in value ? value.calendar : "BS");
  const result = addMonthsCore(value, amount, kind);
  return !("calendar" in value) ? result.date : result;
}

export function addYears(value: CalendarDate, amount: number): CalendarDate;
export function addYears<T extends PlainDate>(value: T, amount: number): T;
export function addYears<T extends PlainDate>(value: T, amount: number, calendar: CalendarKind): T;
export function addYears(
  value: DateLike,
  amount: number,
  calendar?: CalendarKind,
): CalendarDate | PlainDate {
  assertInteger(amount, "Year amount");
  return applyAddMonths(value, amount * 12, calendar);
}

export function subtractDays(value: CalendarDate, amount: number): CalendarDate;
export function subtractDays<T extends PlainDate>(value: T, amount: number): T;
export function subtractDays<T extends PlainDate>(
  value: T,
  amount: number,
  calendar: CalendarKind,
): T;
export function subtractDays(
  value: DateLike,
  amount: number,
  calendar?: CalendarKind,
): CalendarDate | PlainDate {
  assertInteger(amount, "Day amount");
  return applyAddDays(value, -amount, calendar);
}

export function subtractMonths(value: CalendarDate, amount: number): CalendarDate;
export function subtractMonths<T extends PlainDate>(value: T, amount: number): T;
export function subtractMonths<T extends PlainDate>(
  value: T,
  amount: number,
  calendar: CalendarKind,
): T;
export function subtractMonths(
  value: DateLike,
  amount: number,
  calendar?: CalendarKind,
): CalendarDate | PlainDate {
  assertInteger(amount, "Month amount");
  return applyAddMonths(value, -amount, calendar);
}

export function subtractYears(value: CalendarDate, amount: number): CalendarDate;
export function subtractYears<T extends PlainDate>(value: T, amount: number): T;
export function subtractYears<T extends PlainDate>(
  value: T,
  amount: number,
  calendar: CalendarKind,
): T;
export function subtractYears(
  value: DateLike,
  amount: number,
  calendar?: CalendarKind,
): CalendarDate | PlainDate {
  assertInteger(amount, "Year amount");
  return applyAddMonths(value, -amount * 12, calendar);
}

/** Signed day count, `left - right`. Untagged objects need a calendar. */
export function differenceInDays(left: DateLike, right: DateLike, calendar?: CalendarKind): number {
  return toSerial(left, calendar) - toSerial(right, calendar);
}

/**
 * Whole months, `left - right`, counted in the calendar of `left` unless one is passed.
 * A month is complete on the same day, or on the last day of a shorter month.
 */
export function differenceInMonths(
  left: DateLike,
  right: DateLike,
  calendar?: CalendarKind,
): number {
  const leftDate = resolveCalendarDate(left, calendar);
  const target = calendar ?? leftDate.calendar;
  const a = toSerial(leftDate);
  const b = toSerial(resolveCalendarDate(right, target));
  const from = fromSerial(Math.min(a, b), target).date;
  const to = fromSerial(Math.max(a, b), target).date;
  const dueDay = Math.min(from.day, getDaysInMonth(target, to.year, to.month));
  const months =
    (to.year - from.year) * MONTHS_IN_YEAR + to.month - from.month - (to.day < dueDay ? 1 : 0);
  return a < b && months > 0 ? -months : months;
}

/** Whole years, `left - right`. With a birthday on the right this is an age. */
export function differenceInYears(
  left: DateLike,
  right: DateLike,
  calendar?: CalendarKind,
): number {
  // Adding zero turns -0 into 0.
  return Math.trunc(differenceInMonths(left, right, calendar) / MONTHS_IN_YEAR) + 0;
}

export function daysBetween(left: DateLike, right: DateLike, calendar?: CalendarKind): number {
  return Math.abs(differenceInDays(left, right, calendar));
}

export function getMonthIndex(value: DateLike, calendar?: CalendarKind): number {
  return resolveCalendarDate(value, calendar).date.month - 1;
}

export function getWeekday(value: DateLike, calendar?: CalendarKind): Weekday {
  return weekdayFromSerial(toSerial(value, calendar) + BS_ANCHOR_SERIAL);
}

export function getFirstDayOfMonth(value: DateLike, calendar?: CalendarKind): CalendarDate {
  const resolved = resolveCalendarDate(value, calendar);
  return { calendar: resolved.calendar, date: { ...resolved.date, day: 1 } };
}

export function getLastDayOfMonth(value: DateLike, calendar?: CalendarKind): CalendarDate {
  const resolved = resolveCalendarDate(value, calendar);
  const length =
    resolved.calendar === "BS"
      ? bsMonthLength(resolved.date.year, resolved.date.month)
      : daysInGregorianMonth(resolved.date.year, resolved.date.month);
  return { calendar: resolved.calendar, date: { ...resolved.date, day: length } };
}

export function getFirstDayOfYear(value: DateLike, calendar?: CalendarKind): CalendarDate {
  const resolved = resolveCalendarDate(value, calendar);
  return { calendar: resolved.calendar, date: { year: resolved.date.year, month: 1, day: 1 } };
}

export function getLastDayOfYear(value: DateLike, calendar?: CalendarKind): CalendarDate {
  const resolved = resolveCalendarDate(value, calendar);
  const month = MONTHS_IN_YEAR;
  const length =
    resolved.calendar === "BS"
      ? bsMonthLength(resolved.date.year, month)
      : daysInGregorianMonth(resolved.date.year, month);
  return { calendar: resolved.calendar, date: { year: resolved.date.year, month, day: length } };
}

export function getDaysInMonth(calendar: CalendarKind, year: number, month: number): number {
  if (calendar === "BS") {
    assertValidBsDate({ year, month, day: 1 });
    return bsMonthLength(year, month);
  }
  const length = daysInGregorianMonth(year, month);
  if (!length) throw new InvalidDateError("AD month must be between 1 and 12", "AD");
  return length;
}

export function getDaysInYear(calendar: CalendarKind, year: number): number {
  if (calendar === "BS") {
    assertValidBsDate({ year, month: 1, day: 1 });
    return (
      bsSerial({ year, month: MONTHS_IN_YEAR, day: bsMonthLength(year, MONTHS_IN_YEAR) }) -
      bsSerial({ year, month: 1, day: 1 }) +
      1
    );
  }
  return daysInGregorianMonth(year, 2) === 29 ? 366 : 365;
}

export function toCalendarDay(value: DateLike, calendar?: CalendarKind): CalendarDay {
  const resolved = resolveCalendarDate(value, calendar);
  const serial = toSerial(resolved);
  if (resolved.calendar === "BS") {
    return {
      bs: resolved.date,
      ad: civilFromDays(BS_ANCHOR_SERIAL + serial),
      weekday: weekdayFromSerial(serial + BS_ANCHOR_SERIAL),
    };
  }
  return {
    bs: serialToBs(serial),
    ad: resolved.date,
    weekday: weekdayFromSerial(serial + BS_ANCHOR_SERIAL),
  };
}

export { MAX_AD_SERIAL, MIN_AD_SERIAL };
