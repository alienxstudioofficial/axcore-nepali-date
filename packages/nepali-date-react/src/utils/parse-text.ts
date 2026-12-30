import {
  LOCALES,
  parseDate,
  toEnglishNumerals,
  type CalendarDate,
  type CalendarKind,
} from "@axcore/nepali-date";

export type ParsedText =
  | { readonly status: "valid"; readonly date: CalendarDate }
  /** The text does not have the shape of a date yet, for example while typing. */
  | { readonly status: "incomplete" }
  /** The text is shaped like a date that does not exist or is not supported. */
  | { readonly status: "invalid"; readonly message: string };

const TOKEN = /\[([^\]]*)\]|YYYY|MMMM|MMM|MM|M|DD|D|dddd|ddd|[\s\S]/g;

function monthFromName(name: string, calendar: CalendarKind): number | null {
  const wanted = name.toLocaleLowerCase();
  const lists = [LOCALES.en, LOCALES.ne].flatMap((locale) =>
    calendar === "AD"
      ? [locale.gregorianMonths, locale.gregorianMonthsShort]
      : [locale.months, locale.monthsShort],
  );
  for (const list of lists) {
    const index = list.findIndex((month) => month.toLocaleLowerCase() === wanted);
    if (index >= 0) return index + 1;
  }
  return null;
}

/** Reads text written in the display pattern. Returns an ISO-shaped string or null. */
function readPattern(
  text: string,
  pattern: string,
  calendar: CalendarKind,
  strict: boolean,
): string | null {
  const fields: string[] = [];
  let source = "";
  for (const [token, literal] of pattern.matchAll(TOKEN)) {
    if (token === "YYYY") {
      source += "(\\d{4})";
      fields.push("year");
    } else if (token === "MMMM" || token === "MMM") {
      source += "([^\\s\\d.,/-]+)";
      fields.push("name");
    } else if (token === "MM" || token === "M" || token === "DD" || token === "D") {
      source += strict && token.length === 2 ? "(\\d{2})" : "(\\d{1,2})";
      fields.push(token.startsWith("M") ? "month" : "day");
    } else if (token === "dddd" || token === "ddd") {
      source += "[^\\s\\d,]+";
    } else if (literal === undefined && /[A-Za-z]/.test(token)) {
      return null;
    } else {
      const exact = literal ?? token;
      source += /^\s+$/.test(exact) ? "\\s+" : exact.replace(/[.*+?^${}()|[\]\\/-]/g, "\\$&");
    }
  }
  const match = new RegExp(`^${source}$`, "i").exec(text);
  if (!match) return null;
  const values: Record<string, string> = {};
  fields.forEach((field, index) => {
    values[field] = match[index + 1] ?? "";
  });
  const month = values.name ? monthFromName(values.name, calendar) : values.month;
  if (!values.year || !month || !values.day) return null;
  return `${values.year}-${String(month).padStart(2, "0")}-${values.day.padStart(2, "0")}`;
}

export function parseText(
  input: string,
  calendar: CalendarKind,
  pattern: string,
  mode: "strict" | "permissive",
): ParsedText {
  const text = toEnglishNumerals(input.trim());
  const strict = mode === "strict";
  let iso = readPattern(text, pattern, calendar, strict);
  if (!iso && !strict && pattern.startsWith("YYYY")) {
    // Numeric phone keypads have no separator key, so accept 20830902.
    const compact = /^(\d{4})(\d{2})(\d{2})$/.exec(text);
    if (compact) iso = `${compact[1]}-${compact[2]}-${compact[3]}`;
  }
  const isoShape = strict ? /^\d{4}([-/.])\d{2}\1\d{2}$/ : /^\d{4}([-/.])\d{1,2}\1\d{1,2}$/;
  if (!iso && isoShape.test(text)) iso = text;
  if (!iso) return { status: "incomplete" };
  try {
    return { status: "valid", date: parseDate(iso, { calendar }) };
  } catch (error) {
    return { status: "invalid", message: error instanceof Error ? error.message : "Invalid date" };
  }
}
