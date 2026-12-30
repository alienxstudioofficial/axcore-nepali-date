import { InvalidDateError } from "../errors";
import type { GregorianDate } from "../types";
import { assertValidAdDate } from "../validation";

export interface TimestampOptions {
  readonly timeZone?: string | undefined;
  readonly hour?: number | undefined;
  readonly minute?: number | undefined;
  readonly second?: number | undefined;
  readonly millisecond?: number | undefined;
}

const formatters = new Map<string, Intl.DateTimeFormat>();
const FORMAT_LOCALE = "en-US-u-ca-gregory-nu-latn";

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  const cached = formatters.get(timeZone);
  if (cached) return cached;
  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat(FORMAT_LOCALE, {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
  } catch {
    throw new InvalidDateError(`Unknown IANA time zone ${JSON.stringify(timeZone)}`, "AD");
  }
  formatters.set(timeZone, formatter);
  return formatter;
}

function wallParts(
  timestamp: number,
  timeZone: string,
): GregorianDate & { hour: number; minute: number; second: number } {
  const values: Record<string, number> = {};
  for (const part of formatterFor(timeZone).formatToParts(new Date(timestamp))) {
    if (part.type !== "literal") values[part.type] = Number(part.value);
  }
  return {
    year: values.year ?? 0,
    month: values.month ?? 0,
    day: values.day ?? 0,
    hour: values.hour ?? 0,
    minute: values.minute ?? 0,
    second: values.second ?? 0,
  };
}

/** Reads a timestamp as a civil date in an explicit IANA zone. No ambient local zone is used. */
export function timestampToAd(timestamp: number | Date, timeZone: string): GregorianDate {
  const milliseconds = timestamp instanceof Date ? timestamp.getTime() : timestamp;
  if (!Number.isFinite(milliseconds))
    throw new InvalidDateError("Timestamp must be a finite number", "AD");
  const parts = wallParts(milliseconds, timeZone);
  const date = { year: parts.year, month: parts.month, day: parts.day };
  assertValidAdDate(date);
  return date;
}

/** Creates a timestamp for a wall-clock time. The default is local noon, which avoids most DST gaps. */
export function adToTimestamp(date: GregorianDate, options: TimestampOptions = {}): number {
  assertValidAdDate(date);
  const timeZone = options.timeZone ?? "UTC";
  const hour = options.hour ?? 12;
  const minute = options.minute ?? 0;
  const second = options.second ?? 0;
  const millisecond = options.millisecond ?? 0;
  if (
    ![hour, minute, second, millisecond].every(Number.isInteger) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59 ||
    second < 0 ||
    second > 59 ||
    millisecond < 0 ||
    millisecond > 999
  ) {
    throw new InvalidDateError("Time components are outside clock bounds", "AD");
  }
  const wanted = Date.UTC(date.year, date.month - 1, date.day, hour, minute, second, millisecond);
  let guess = wanted;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const parts = wallParts(guess, timeZone);
    const observed = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
      millisecond,
    );
    const correction = wanted - observed;
    guess += correction;
    if (correction === 0) return guess;
  }
  throw new InvalidDateError(
    "That local wall time does not exist in the requested time zone",
    "AD",
  );
}

export function adToJSDate(date: GregorianDate, options: TimestampOptions = {}): Date {
  return new Date(adToTimestamp(date, options));
}

export function adFromJSDate(value: Date, timeZone: string): GregorianDate {
  return timestampToAd(value, timeZone);
}
