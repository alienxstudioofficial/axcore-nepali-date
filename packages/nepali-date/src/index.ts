import { version as packageVersion } from "../package.json";

export { NepaliDate, formatDate, resolveDate } from "./nepali-date";
export type { NepaliDatePlugin } from "./nepali-date";
export { formatRelative, fromNow, isToday } from "./relative";
export type { NowOptions, RelativeOptions } from "./relative";
export { getDefaultLocale, setDefaultLocale } from "./localization/default-locale";
export { adToBs, bsToAd, toResolvedDate, bsToIso, adToIso } from "./conversion";
export type { AdInput, BsInput } from "./conversion";
export { parseBsDate, parseAdDate, parseDate } from "./parsing";
export type { ParseDateOptions } from "./parsing";
export { formatBs, formatAd } from "./formatting";
export {
  addDays,
  subtractDays,
  addMonths,
  subtractMonths,
  addYears,
  subtractYears,
  differenceInDays,
  differenceInMonths,
  differenceInYears,
  daysBetween,
  getFirstDayOfMonth,
  getLastDayOfMonth,
  getFirstDayOfYear,
  getLastDayOfYear,
  getDaysInMonth,
  getDaysInYear,
  getMonthIndex,
  getWeekday,
  toSerial,
  toCalendarDay,
} from "./arithmetic";
export { getCalendarMonth, getBsMonthMatrix, getAdMonthMatrix } from "./calendar";
export {
  compareDates,
  isBefore,
  isAfter,
  isEqual,
  isBetween,
  isSameDay,
  isSameMonth,
  isSameYear,
} from "./comparison";
export { isValidBsDate, isValidAdDate } from "./validation";
export { toNepaliNumerals, toEnglishNumerals } from "./localization/numerals";
export {
  EN_LOCALE,
  NE_LOCALE,
  LOCALES,
  MIN_BS_YEAR,
  MAX_BS_YEAR,
  LAST_OFFICIAL_BS_YEAR,
  MIN_BS,
  MAX_BS,
  DATA_VERSION,
  MONTHS_IN_YEAR,
} from "./constants";
export {
  NepaliDateError,
  InvalidDateError,
  UnsupportedDateRangeError,
  InvalidCalendarError,
  InvalidFormatError,
  InvalidDateRangeError,
} from "./errors";
export { timestampToAd, adToTimestamp, adToJSDate, adFromJSDate } from "./timezone";
export type { TimestampOptions } from "./timezone";
export type {
  BikramSambatDate,
  GregorianDate,
  CalendarDate,
  CalendarKind,
  CalendarDay,
  CalendarMonth,
  CalendarOptions,
  FormatOptions,
  LocaleCode,
  LocaleDefinition,
  NumberingSystem,
  ParseOptions,
  ResolvedDate,
  Weekday,
} from "./types";

export const version: string = packageVersion;
