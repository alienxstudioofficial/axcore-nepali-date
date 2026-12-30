import { DEFAULT_WEEK_START } from "../constants";
import { adToBs, bsToAd } from "../conversion";
import {
  bsMonthLength,
  daysFromCivil,
  daysInGregorianMonth,
  weekdayFromSerial,
} from "../internal/calendar";
import type { CalendarDay, CalendarMonth, CalendarOptions } from "../types";
import { assertValidAdDate, assertValidBsDate } from "../validation";

export function getBsMonthMatrix(
  year: number,
  month: number,
  options: CalendarOptions = {},
): CalendarMonth {
  assertValidBsDate({ year, month, day: 1 });
  const firstAd = bsToAd({ year, month, day: 1 });
  const total = bsMonthLength(year, month);
  const firstWeekday = weekdayFromSerial(daysFromCivil(firstAd.year, firstAd.month, firstAd.day));
  const cells: (CalendarDay | null)[] = Array.from(
    { length: (firstWeekday - (options.weekStartsOn ?? DEFAULT_WEEK_START) + 7) % 7 },
    () => null,
  );
  for (let day = 1; day <= total; day += 1) {
    const bs = { year, month, day };
    const ad = bsToAd(bs);
    cells.push({ bs, ad, weekday: weekdayFromSerial(daysFromCivil(ad.year, ad.month, ad.day)) });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (CalendarDay | null)[][] = [];
  for (let index = 0; index < cells.length; index += 7) weeks.push(cells.slice(index, index + 7));
  return { year, month, weeks };
}

export function getAdMonthMatrix(
  year: number,
  month: number,
  options: CalendarOptions = {},
): CalendarMonth {
  const total = daysInGregorianMonth(year, month);
  if (month < 1 || month > 12 || total === 0) assertValidAdDate({ year, month, day: 1 });
  const firstWeekday = weekdayFromSerial(daysFromCivil(year, month, 1));
  const cells: (CalendarDay | null)[] = Array.from(
    { length: (firstWeekday - (options.weekStartsOn ?? DEFAULT_WEEK_START) + 7) % 7 },
    () => null,
  );
  for (let day = 1; day <= total; day += 1) {
    const ad = { year, month, day };
    try {
      cells.push({
        bs: adToBs(ad),
        ad,
        weekday: weekdayFromSerial(daysFromCivil(year, month, day)),
      });
    } catch {
      // The supported AD range starts and ends mid-month; boundary days are not selectable.
      cells.push(null);
    }
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (CalendarDay | null)[][] = [];
  for (let index = 0; index < cells.length; index += 7) weeks.push(cells.slice(index, index + 7));
  return { year, month, weeks };
}

export function getCalendarMonth(
  calendar: "BS" | "AD",
  year: number,
  month: number,
  options: CalendarOptions = {},
): CalendarMonth {
  return calendar === "BS"
    ? getBsMonthMatrix(year, month, options)
    : getAdMonthMatrix(year, month, options);
}
