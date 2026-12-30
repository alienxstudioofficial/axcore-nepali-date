import { LOCALES } from "../constants";
import { InvalidFormatError } from "../errors";
import { BS_ANCHOR_SERIAL, bsSerial, daysFromCivil, weekdayFromSerial } from "../internal/calendar";
import { getDefaultLocale } from "../localization/default-locale";
import { toNepaliNumerals } from "../localization/numerals";
import type {
  BikramSambatDate,
  FormatOptions,
  GregorianDate,
  LocaleDefinition,
  NumberingSystem,
} from "../types";
import { assertValidAdDate, assertValidBsDate } from "../validation";

// Longest first, so that "MMMM" is never read as "MM" twice.
const TOKENS = [
  "YYYY",
  "MMMM",
  "dddd",
  "MMM",
  "ddd",
  "YY",
  "MM",
  "DD",
  "dd",
  "M",
  "D",
  "d",
] as const;

export function localeFor(locale: FormatOptions["locale"] = getDefaultLocale()): LocaleDefinition {
  return typeof locale === "string" ? (LOCALES[locale] ?? LOCALES.en) : locale;
}

function pad(value: number, length = 2): string {
  return String(value).padStart(length, "0");
}

function formatCore(
  date: { year: number; month: number; day: number },
  pattern: string,
  calendar: "BS" | "AD",
  options: FormatOptions,
): string {
  const locale = localeFor(options.locale);
  const numbering: NumberingSystem =
    options.numberingSystem ?? (locale.code === "ne" ? "deva" : "latn");
  const number = (value: string): string =>
    numbering === "deva" ? toNepaliNumerals(value) : value;
  const useAd = calendar === "AD";
  const weekday = weekdayFromSerial(
    useAd ? daysFromCivil(date.year, date.month, date.day) : BS_ANCHOR_SERIAL + bsSerial(date),
  );
  const months = useAd ? (locale.gregorianMonths ?? LOCALES.en.gregorianMonths) : locale.months;
  const shortMonths = useAd
    ? (locale.gregorianMonthsShort ?? LOCALES.en.gregorianMonthsShort)
    : locale.monthsShort;
  let output = "";

  for (let cursor = 0; cursor < pattern.length; cursor += 1) {
    const character = pattern[cursor] as string;
    if (character === "[") {
      const end = pattern.indexOf("]", cursor + 1);
      if (end < 0) throw new InvalidFormatError("Unclosed literal in date format");
      output += pattern.slice(cursor + 1, end);
      cursor = end;
      continue;
    }
    const token = TOKENS.find((candidate) => pattern.startsWith(candidate, cursor));
    if (token) {
      let value: string;
      switch (token) {
        case "YYYY":
          value = number(pad(date.year, 4));
          break;
        case "YY":
          value = number(pad(date.year % 100, 2));
          break;
        case "MMMM":
          value = months[date.month - 1] ?? "";
          break;
        case "MMM":
          value = shortMonths[date.month - 1] ?? "";
          break;
        case "MM":
          value = number(pad(date.month));
          break;
        case "M":
          value = number(String(date.month));
          break;
        case "DD":
          value = number(pad(date.day));
          break;
        case "D":
          value = number(String(date.day));
          break;
        case "dddd":
          value = locale.weekdays[weekday] ?? "";
          break;
        case "ddd":
          value = locale.weekdaysShort[weekday] ?? "";
          break;
        case "dd":
          value = number(pad(weekday));
          break;
        case "d":
          value = number(String(weekday));
          break;
      }
      output += value;
      cursor += token.length - 1;
    } else if (/[A-Za-z]/.test(character)) {
      throw new InvalidFormatError(
        `Unknown format token at position ${cursor}; quote literal text as [text]`,
      );
    } else {
      output += character;
    }
  }
  return output;
}

/**
 * Formats a BS date. Put literal letters in square brackets.
 * @example formatBs({ year: 2083, month: 9, day: 2 }, "DD MMMM YYYY", { locale: "ne" }) // "०२ पुस २०८३"
 */
export function formatBs(
  date: BikramSambatDate,
  pattern: string,
  options: FormatOptions = {},
): string {
  assertValidBsDate(date);
  return formatCore(date, pattern, "BS", options);
}

/**
 * Formats an AD date with the same tokens as `formatBs`.
 * @example formatAd({ year: 2026, month: 12, day: 17 }, "D MMM YYYY") // "17 Dec 2026"
 */
export function formatAd(
  date: GregorianDate,
  pattern: string,
  options: FormatOptions = {},
): string {
  assertValidAdDate(date);
  return formatCore(date, pattern, "AD", options);
}
