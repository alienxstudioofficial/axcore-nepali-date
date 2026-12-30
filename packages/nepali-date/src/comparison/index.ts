import { resolveCalendarDate, toSerial, type DateLike } from "../arithmetic";
import { adToBs, bsToAd } from "../conversion";
import { InvalidDateRangeError } from "../errors";
import type { CalendarKind } from "../types";

export function compareDates(left: DateLike, right: DateLike, calendar?: CalendarKind): -1 | 0 | 1 {
  const difference = toSerial(left, calendar) - toSerial(right, calendar);
  return difference < 0 ? -1 : difference > 0 ? 1 : 0;
}

export function isBefore(left: DateLike, right: DateLike, calendar?: CalendarKind): boolean {
  return compareDates(left, right, calendar) < 0;
}

export function isAfter(left: DateLike, right: DateLike, calendar?: CalendarKind): boolean {
  return compareDates(left, right, calendar) > 0;
}

export function isEqual(left: DateLike, right: DateLike, calendar?: CalendarKind): boolean {
  return compareDates(left, right, calendar) === 0;
}

export function isBetween(
  value: DateLike,
  start: DateLike,
  end: DateLike,
  options: { readonly calendar?: CalendarKind; readonly inclusive?: boolean } = {},
): boolean {
  const startSerial = toSerial(start, options.calendar);
  const endSerial = toSerial(end, options.calendar);
  if (startSerial > endSerial)
    throw new InvalidDateRangeError("Range start must not be after range end");
  const serial = toSerial(value, options.calendar);
  return options.inclusive === false
    ? serial > startSerial && serial < endSerial
    : serial >= startSerial && serial <= endSerial;
}

export function isSameDay(left: DateLike, right: DateLike, calendar?: CalendarKind): boolean {
  return toSerial(left, calendar) === toSerial(right, calendar);
}

export function isSameMonth(left: DateLike, right: DateLike, calendar?: CalendarKind): boolean {
  const leftDate = resolveCalendarDate(left, calendar);
  const target = calendar ?? leftDate.calendar;
  const a = convertCalendar(leftDate, target);
  const b = convertCalendar(resolveCalendarDate(right, target), target);
  return a.date.year === b.date.year && a.date.month === b.date.month;
}

export function isSameYear(left: DateLike, right: DateLike, calendar?: CalendarKind): boolean {
  const leftDate = resolveCalendarDate(left, calendar);
  const target = calendar ?? leftDate.calendar;
  const a = convertCalendar(leftDate, target);
  const b = convertCalendar(resolveCalendarDate(right, target), target);
  return a.date.year === b.date.year;
}

function convertCalendar(value: ReturnType<typeof resolveCalendarDate>, target: CalendarKind) {
  if (value.calendar === target) return value;
  return target === "BS"
    ? ({ calendar: "BS", date: adToBs(value.date) } as const)
    : ({ calendar: "AD", date: bsToAd(value.date) } as const);
}
