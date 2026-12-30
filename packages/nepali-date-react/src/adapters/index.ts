import {
  MAX_BS,
  MIN_BS,
  adToBs,
  addDays,
  bsToAd,
  formatAd,
  formatBs,
  getDefaultLocale,
  timestampToAd,
  toSerial,
  type BikramSambatDate,
  type CalendarKind,
  type GregorianDate,
  type LocaleCode,
  type NepaliDate,
  type NumberingSystem,
} from "@axcore/nepali-date";
import type { DateChangeContext, DateValue, SelectedDate, ViewMonth } from "../types";

function selected(bs: BikramSambatDate, ad: GregorianDate): SelectedDate {
  return Object.freeze({
    bs: Object.freeze({ ...bs }),
    ad: Object.freeze({ ...ad }),
    toCalendar(calendar: CalendarKind = "BS") {
      return calendar === "BS"
        ? { calendar: "BS" as const, date: bs }
        : { calendar: "AD" as const, date: ad };
    },
  });
}

export function fromBs(date: BikramSambatDate): SelectedDate {
  return selected(date, bsToAd(date));
}

export function fromAd(date: GregorianDate): SelectedDate {
  return selected(adToBs(date), date);
}

export function fromNepaliDate(date: NepaliDate): SelectedDate {
  return selected(date.bs, date.ad);
}

export function activeDate(
  value: SelectedDate,
  calendar: CalendarKind,
): BikramSambatDate | GregorianDate {
  return calendar === "BS" ? value.bs : value.ad;
}

export function formatSelected(
  date: SelectedDate,
  calendar: CalendarKind,
  pattern = "DD MMMM YYYY",
  locale: LocaleCode = getDefaultLocale(),
  numberingSystem?: NumberingSystem,
): string {
  const options = numberingSystem ? { locale, numberingSystem } : { locale };
  return calendar === "BS"
    ? formatBs(date.bs, pattern, options)
    : formatAd(date.ad, pattern, options);
}

export function makeContext(
  date: SelectedDate,
  calendar: CalendarKind,
  locale: LocaleCode = getDefaultLocale(),
): DateChangeContext {
  return {
    bs: date.bs,
    ad: date.ad,
    calendar,
    formatted: formatSelected(date, calendar, "DD MMMM YYYY", locale),
    formattedBs: formatSelected(date, "BS", "DD MMMM YYYY", "en"),
    formattedAd: formatSelected(date, "AD", "DD MMMM YYYY", "en"),
  };
}

export function todayDate(timeZone?: string): SelectedDate {
  try {
    const zone = timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
    return fromAd(timestampToAd(Date.now(), zone));
  } catch {
    // Dates outside the supported range still need a deterministic browsing anchor.
    return lastSupportedDate();
  }
}

/** The current day, or null when the clock is outside the supported calendar range. */
export function currentDate(timeZone: string): SelectedDate | null {
  try {
    return fromAd(timestampToAd(Date.now(), timeZone));
  } catch {
    return null;
  }
}

/** Stable identity for a civil day, independent of object identity. */
export function dayKey(date: DateValue | undefined): string {
  return date ? `${date.ad.year}-${date.ad.month}-${date.ad.day}` : "";
}

export function serialOf(date: SelectedDate): number {
  return toSerial(date.toCalendar("AD"));
}

export function dateFromSerial(serial: number): SelectedDate | null {
  try {
    const result = addDays({ calendar: "BS", date: MIN_BS }, serial);
    return result.calendar === "BS" ? fromBs(result.date) : fromAd(result.date);
  } catch {
    return null;
  }
}

export function clampDate(
  date: SelectedDate,
  minDate: SelectedDate | undefined,
  maxDate: SelectedDate | undefined,
): SelectedDate {
  if (minDate && serialOf(date) < serialOf(minDate)) return minDate;
  if (maxDate && serialOf(date) > serialOf(maxDate)) return maxDate;
  return date;
}

export function lastSupportedDate(): SelectedDate {
  return fromBs(MAX_BS);
}

export function viewOf(date: SelectedDate, calendar: CalendarKind): ViewMonth {
  const { year, month } = activeDate(date, calendar);
  return { year, month };
}

/** Months counted from year zero, so views can be compared and shifted as integers. */
export function monthIndex(view: ViewMonth): number {
  return view.year * 12 + view.month - 1;
}

export function viewFromIndex(index: number): ViewMonth {
  return { year: Math.floor(index / 12), month: (((index % 12) + 12) % 12) + 1 };
}

export function shiftMonth(view: ViewMonth, _calendar: CalendarKind, delta: number): ViewMonth {
  return viewFromIndex(monthIndex(view) + delta);
}

/** First and last browsable month, narrowed by optional min/max dates. */
export function viewBounds(
  calendar: CalendarKind,
  minDate?: SelectedDate,
  maxDate?: SelectedDate,
): { min: number; max: number } {
  const first = monthIndex(viewOf(fromBs(MIN_BS), calendar));
  const last = monthIndex(viewOf(lastSupportedDate(), calendar));
  return {
    min: minDate ? Math.max(first, monthIndex(viewOf(minDate, calendar))) : first,
    max: maxDate ? Math.min(last, monthIndex(viewOf(maxDate, calendar))) : last,
  };
}

export function clampView(
  view: ViewMonth,
  calendar: CalendarKind,
  bounds: { min: number; max: number } = viewBounds(calendar),
): ViewMonth {
  return viewFromIndex(Math.min(Math.max(monthIndex(view), bounds.min), bounds.max));
}
