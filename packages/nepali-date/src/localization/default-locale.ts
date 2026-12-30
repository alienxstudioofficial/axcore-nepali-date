import { LOCALES } from "../constants";
import { NepaliDateError } from "../errors";
import type { LocaleCode } from "../types";

let defaultLocale: LocaleCode = "en";

/**
 * Sets the language used wherever no `locale` is passed. Call it once while the app starts.
 * It is shared by the whole process: on a server with users in several languages, pass `locale`.
 */
export function setDefaultLocale(locale: LocaleCode): void {
  if (!Object.hasOwn(LOCALES, locale))
    throw new NepaliDateError(`Unknown locale ${JSON.stringify(locale)}; use "en" or "ne"`);
  defaultLocale = locale;
}

export function getDefaultLocale(): LocaleCode {
  return defaultLocale;
}
