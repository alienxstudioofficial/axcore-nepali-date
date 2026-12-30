import {
  addDays,
  addMonths,
  addYears,
  differenceInDays,
  differenceInMonths,
  differenceInYears,
  getFirstDayOfMonth,
  getFirstDayOfYear,
  getLastDayOfMonth,
  getLastDayOfYear,
  getWeekday,
  resolveCalendarDate,
  subtractDays,
  subtractMonths,
  subtractYears,
} from "./arithmetic";
import { compareDates, isBetween } from "./comparison";
import { adToBs, adToIso, bsToAd, bsToIso, type AdInput, type BsInput } from "./conversion";
import { formatAd, formatBs } from "./formatting";
import { parseDate, type ParseDateOptions } from "./parsing";
import {
  formatRelative,
  fromNow,
  isToday,
  type NowOptions,
  type RelativeOptions,
} from "./relative";
import { adFromJSDate, adToJSDate, type TimestampOptions } from "./timezone";
import type {
  BikramSambatDate,
  CalendarDate,
  CalendarKind,
  FormatOptions,
  GregorianDate,
  ParseOptions,
  Weekday,
} from "./types";
import { assertValidAdDate, assertValidBsDate } from "./validation";

/** Adds methods to `NepaliDate.prototype` or statics to the class. */
export type NepaliDatePlugin = (target: typeof NepaliDate) => void;

const installed = /* @__PURE__ */ new WeakSet<NepaliDatePlugin>();

/** Immutable value object. All derivations return a new instance. */
export class NepaliDate {
  readonly bs: BikramSambatDate;
  readonly ad: GregorianDate;

  constructor(input: BsInput, options: ParseOptions = {}) {
    const bs = typeof input === "string" ? parseBsStrictly(input, options) : input;
    assertValidBsDate(bs);
    this.bs = Object.freeze({ year: bs.year, month: bs.month, day: bs.day });
    this.ad = bsToAd(this.bs);
    Object.freeze(this);
  }

  /** Installs a plugin for the whole app. Installing the same plugin again does nothing. */
  static extend(plugin: NepaliDatePlugin): typeof NepaliDate {
    if (!installed.has(plugin)) {
      plugin(NepaliDate);
      installed.add(plugin);
    }
    return NepaliDate;
  }

  static fromBS(input: BsInput, options: ParseOptions = {}): NepaliDate {
    return new NepaliDate(input, options);
  }

  static fromAD(input: AdInput, options: ParseOptions = {}): NepaliDate {
    const ad = typeof input === "string" ? parseAdInput(input, options) : input;
    assertValidAdDate(ad);
    return new NepaliDate(adToBs(ad));
  }

  static fromCalendarDate(input: CalendarDate, options: ParseOptions = {}): NepaliDate {
    return input.calendar === "BS"
      ? new NepaliDate(input.date, options)
      : NepaliDate.fromAD(input.date, options);
  }

  static parse(value: string, options: ParseDateOptions = {}): NepaliDate {
    return NepaliDate.fromCalendarDate(parseDate(value, options));
  }

  static fromDate(value: Date, timeZone: string): NepaliDate {
    return NepaliDate.fromAD(adFromJSDate(value, timeZone));
  }

  static fromTimestamp(timestamp: number | Date, timeZone: string): NepaliDate {
    return NepaliDate.fromAD(
      adFromJSDate(timestamp instanceof Date ? timestamp : new Date(timestamp), timeZone),
    );
  }

  /** The current day in an IANA zone. Throws once the clock passes the supported range. */
  static today(timeZone: string, now: number | Date = Date.now()): NepaliDate {
    return NepaliDate.fromTimestamp(now, timeZone);
  }

  toBS(): BikramSambatDate {
    return this.bs;
  }
  toAD(): GregorianDate {
    return this.ad;
  }
  toCalendar(): { readonly calendar: "BS"; readonly date: BikramSambatDate };
  toCalendar(calendar: "BS"): { readonly calendar: "BS"; readonly date: BikramSambatDate };
  toCalendar(calendar: "AD"): { readonly calendar: "AD"; readonly date: GregorianDate };
  toCalendar(calendar: CalendarKind): CalendarDate;
  toCalendar(calendar: CalendarKind = "BS"): CalendarDate {
    return calendar === "BS"
      ? { calendar: "BS", date: this.bs }
      : { calendar: "AD", date: this.ad };
  }
  toISOString(calendar: CalendarKind = "BS"): string {
    return calendar === "BS" ? bsToIso(this.bs) : adToIso(this.ad);
  }
  /** BS date as `YYYY-MM-DD`, so template literals print something useful. */
  toString(): string {
    return this.toISOString("BS");
  }
  toJSON(): string {
    return this.toISOString("BS");
  }
  toDate(options: TimestampOptions = {}): Date {
    return adToJSDate(this.ad, options);
  }

  format(
    pattern: string,
    options: FormatOptions & { readonly calendar?: CalendarKind } = {},
  ): string {
    const { calendar = "BS", ...formatOptions } = options;
    return calendar === "BS"
      ? formatBs(this.bs, pattern, formatOptions)
      : formatAd(this.ad, pattern, formatOptions);
  }

  addDays(amount: number): NepaliDate {
    return NepaliDate.fromBS(addDays(this.toCalendar(), amount).date);
  }
  subtractDays(amount: number): NepaliDate {
    return NepaliDate.fromBS(subtractDays(this.toCalendar(), amount).date);
  }
  addMonths(amount: number): NepaliDate {
    return NepaliDate.fromBS(addMonths(this.toCalendar(), amount).date);
  }
  subtractMonths(amount: number): NepaliDate {
    return NepaliDate.fromBS(subtractMonths(this.toCalendar(), amount).date);
  }
  addYears(amount: number): NepaliDate {
    return NepaliDate.fromBS(addYears(this.toCalendar(), amount).date);
  }
  subtractYears(amount: number): NepaliDate {
    return NepaliDate.fromBS(subtractYears(this.toCalendar(), amount).date);
  }
  getWeekday(): Weekday {
    return getWeekday(this.toCalendar());
  }
  getFirstDayOfMonth(): NepaliDate {
    return NepaliDate.fromBS(getFirstDayOfMonth(this.toCalendar()).date);
  }
  getLastDayOfMonth(): NepaliDate {
    return NepaliDate.fromBS(getLastDayOfMonth(this.toCalendar()).date);
  }
  getFirstDayOfYear(): NepaliDate {
    return NepaliDate.fromBS(getFirstDayOfYear(this.toCalendar()).date);
  }
  getLastDayOfYear(): NepaliDate {
    return NepaliDate.fromBS(getLastDayOfYear(this.toCalendar()).date);
  }
  differenceInDays(other: NepaliDate): number {
    return differenceInDays(this.toCalendar(), other.toCalendar());
  }
  /** Whole months from `other` to this date, counted in BS months unless "AD" is passed. */
  differenceInMonths(other: NepaliDate, calendar: CalendarKind = "BS"): number {
    return differenceInMonths(this, other, calendar);
  }
  /** Whole years from `other` to this date. With a birthday as `other` this is an age. */
  differenceInYears(other: NepaliDate, calendar: CalendarKind = "BS"): number {
    return differenceInYears(this, other, calendar);
  }
  /** This date as seen from `other`, such as "2 weeks ago". */
  from(other: NepaliDate, options?: RelativeOptions): string {
    return formatRelative(this, other, options);
  }
  /** `other` as seen from this date; the opposite direction of `from`. */
  to(other: NepaliDate, options?: RelativeOptions): string {
    return formatRelative(other, this, options);
  }
  /** This date as seen from today, such as "yesterday" or "भोलि". */
  fromNow(timeZone: string, options?: NowOptions): string {
    return fromNow(this, timeZone, options);
  }
  /** Today as seen from this date; the opposite direction of `fromNow`. */
  toNow(timeZone: string, options: NowOptions = {}): string {
    return formatRelative(NepaliDate.today(timeZone, options.now), this, options);
  }
  isToday(timeZone: string, now?: number | Date): boolean {
    return isToday(this, timeZone, now === undefined ? {} : { now });
  }
  compare(other: NepaliDate): -1 | 0 | 1 {
    return compareDates(this.toCalendar(), other.toCalendar());
  }
  isBefore(other: NepaliDate): boolean {
    return compareDates(this.toCalendar(), other.toCalendar()) < 0;
  }
  isAfter(other: NepaliDate): boolean {
    return compareDates(this.toCalendar(), other.toCalendar()) > 0;
  }
  isEqual(other: NepaliDate): boolean {
    return compareDates(this.toCalendar(), other.toCalendar()) === 0;
  }
  isBetween(start: NepaliDate, end: NepaliDate, inclusive = true): boolean {
    return isBetween(this.toCalendar(), start.toCalendar(), end.toCalendar(), { inclusive });
  }
  isValid(): true {
    return true;
  }
}

function parseBsStrictly(input: string, options: ParseOptions): BikramSambatDate {
  // Kept local so the constructor has one validation path through assertValidBsDate.
  const parsed = parseDate(input, { ...options, calendar: "BS" });
  return parsed.date;
}

function parseAdInput(input: string, options: ParseOptions): GregorianDate {
  return parseDate(input, { ...options, calendar: "AD" }).date;
}

export function formatDate(
  date: CalendarDate,
  pattern: string,
  options: FormatOptions = {},
): string {
  return date.calendar === "BS"
    ? formatBs(date.date, pattern, options)
    : formatAd(date.date, pattern, options);
}

export function resolveDate(
  input: BikramSambatDate | GregorianDate | CalendarDate,
  calendar?: CalendarKind,
): CalendarDate {
  return resolveCalendarDate(input, calendar);
}
