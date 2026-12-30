export type CalendarKind = "BS" | "AD";
export type LocaleCode = "en" | "ne";
export type NumberingSystem = "latn" | "deva";

/** A date in Bikram Sambat. Months are 1-based (Baishakh = 1). */
export interface BikramSambatDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

/** A date in the proleptic Gregorian calendar. Months are 1-based. */
export interface GregorianDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

/** Sunday = 0 through Saturday = 6, matching JavaScript's week convention. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface ParsedCalendarDate {
  readonly calendar: "BS";
  readonly date: BikramSambatDate;
}

export type CalendarDate =
  | { readonly calendar: "BS"; readonly date: BikramSambatDate }
  | { readonly calendar: "AD"; readonly date: GregorianDate };

export interface ResolvedDate {
  readonly bs: BikramSambatDate;
  readonly ad: GregorianDate;
}

export interface CalendarDay {
  readonly bs: BikramSambatDate;
  readonly ad: GregorianDate;
  readonly weekday: Weekday;
}

export interface LocaleDefinition {
  /** Language tag such as "mai"; relative time also passes it to `Intl`. */
  readonly code: string;
  readonly months: readonly string[];
  readonly monthsShort: readonly string[];
  readonly weekdays: readonly string[];
  readonly weekdaysShort: readonly string[];
  readonly weekdaysMin: readonly string[];
  /** Month names for AD dates. English names are used when omitted. */
  readonly gregorianMonths?: readonly string[];
  readonly gregorianMonthsShort?: readonly string[];
}

export interface FormatOptions {
  readonly locale?: LocaleCode | LocaleDefinition | undefined;
  readonly numberingSystem?: NumberingSystem | undefined;
}

export interface ParseOptions {
  /** Strict requires a four-digit year, two-digit month/day and one separator. */
  readonly mode?: "strict" | "permissive" | undefined;
}

export interface CalendarOptions {
  readonly weekStartsOn?: Weekday | undefined;
}

export interface CalendarMonth {
  readonly year: number;
  readonly month: number;
  readonly weeks: readonly (CalendarDay | null)[][];
}
