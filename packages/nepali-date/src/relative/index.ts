import {
  differenceInDays,
  differenceInMonths,
  resolveCalendarDate,
  toSerial,
  type DateLike,
} from "../arithmetic";
import { MONTHS_IN_YEAR } from "../constants";
import { UnsupportedDateRangeError } from "../errors";
import { localeFor } from "../formatting";
import { timestampToAd } from "../timezone";
import type { CalendarDate, CalendarKind, FormatOptions } from "../types";

export interface RelativeOptions extends FormatOptions {
  readonly calendar?: CalendarKind | undefined;
}
export interface NowOptions extends RelativeOptions {
  /** Replaces the clock, for tests. */
  readonly now?: number | Date | undefined;
}

function todayIn(timeZone: string, now: number | Date = Date.now()): CalendarDate {
  return { calendar: "AD", date: timestampToAd(now, timeZone) };
}

/**
 * Describes `value` as seen from `base`, in whole days, weeks, months or years.
 * @example formatRelative(due, today, { locale: "ne" }) // "भोलि"
 */
export function formatRelative(
  value: DateLike,
  base: DateLike,
  options: RelativeOptions = {},
): string {
  const { calendar, numberingSystem } = options;
  const from = resolveCalendarDate(value, calendar);
  const to = resolveCalendarDate(base, calendar ?? from.calendar);
  const days = differenceInDays(from, to);
  const months = differenceInMonths(from, to, calendar);
  const years = Math.trunc(months / MONTHS_IN_YEAR);
  const [amount, unit] = years
    ? ([years, "year"] as const)
    : months
      ? ([months, "month"] as const)
      : Math.abs(days) >= 7
        ? ([Math.trunc(days / 7), "week"] as const)
        : ([days, "day"] as const);
  return new Intl.RelativeTimeFormat(localeFor(options.locale).code, {
    numeric: "auto",
    ...(numberingSystem ? { numberingSystem } : {}),
  }).format(amount, unit);
}

/**
 * Describes a date as seen from today in an IANA time zone.
 * @example fromNow(date, "Asia/Kathmandu") // "3 days ago"
 */
export function fromNow(value: DateLike, timeZone: string, options: NowOptions = {}): string {
  return formatRelative(value, todayIn(timeZone, options.now), options);
}

/** Whether a date is the current day in an IANA time zone. Untagged objects need a calendar. */
export function isToday(
  value: DateLike,
  timeZone: string,
  options: { readonly calendar?: CalendarKind; readonly now?: number | Date } = {},
): boolean {
  const serial = toSerial(value, options.calendar);
  try {
    return serial === toSerial(todayIn(timeZone, options.now));
  } catch (error) {
    // No supported date is today once the clock leaves the supported range.
    if (error instanceof UnsupportedDateRangeError) return false;
    throw error;
  }
}
