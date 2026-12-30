import { InvalidCalendarError, InvalidDateError } from "../errors";
import { normalizeDigits } from "../localization/numerals";
import { assertValidAdDate, assertValidBsDate } from "../validation";
import type {
  BikramSambatDate,
  CalendarDate,
  CalendarKind,
  GregorianDate,
  ParseOptions,
} from "../types";

function parseNumericDate(
  value: string,
  mode: "strict" | "permissive",
  calendar: CalendarKind,
): GregorianDate {
  const numeric = normalizeDigits(value.trim());
  const match =
    mode === "strict"
      ? /^(\d{4})([-/.])(\d{2})\2(\d{2})$/.exec(numeric)
      : /^(\d{4})([-/.])(\d{1,2})\2(\d{1,2})$/.exec(numeric);
  if (!match) {
    throw new InvalidDateError(
      `Expected ${calendar} date as YYYY-MM-DD, YYYY/MM/DD or YYYY.MM.DD (${mode} mode); received ${JSON.stringify(value)}`,
      calendar,
    );
  }
  return { year: Number(match[1]), month: Number(match[3]), day: Number(match[4]) };
}

export function parseBsDate(value: string, options: ParseOptions = {}): BikramSambatDate {
  const date = parseNumericDate(value, options.mode ?? "permissive", "BS");
  assertValidBsDate(date);
  return date;
}

export function parseAdDate(value: string, options: ParseOptions = {}): GregorianDate {
  const date = parseNumericDate(value, options.mode ?? "permissive", "AD");
  assertValidAdDate(date);
  return date;
}

export interface ParseDateOptions extends ParseOptions {
  readonly calendar?: CalendarKind | undefined;
}

/** Parses an explicitly attributed date. A calendar is mandatory when both readings are valid. */
export function parseDate(value: string, options: ParseDateOptions = {}): CalendarDate {
  const mode = options.mode ?? "permissive";
  if (options.calendar === "BS") return { calendar: "BS", date: parseBsDate(value, { mode }) };
  if (options.calendar === "AD") return { calendar: "AD", date: parseAdDate(value, { mode }) };

  const results: CalendarDate[] = [];
  try {
    results.push({ calendar: "BS", date: parseBsDate(value, { mode }) });
  } catch {
    // Try the other calendar before reporting ambiguity or a syntax error.
  }
  try {
    results.push({ calendar: "AD", date: parseAdDate(value, { mode }) });
  } catch {
    // A single match is safe; zero or two matches are handled below.
  }
  if (results.length === 1) return results[0] as CalendarDate;
  if (results.length > 1) {
    throw new InvalidCalendarError(
      `${JSON.stringify(value)} is valid in both BS and AD; pass { calendar: "BS" } or { calendar: "AD" }`,
    );
  }
  throw new InvalidDateError(`${JSON.stringify(value)} is not a supported BS or AD date`);
}
