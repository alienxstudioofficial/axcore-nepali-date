import type { LocaleCode } from "@axcore/nepali-date";
import type { CalendarLabels } from "./types";

type ResolvedLabels = Required<Omit<CalendarLabels, "months" | "weekdays">> &
  Pick<CalendarLabels, "months" | "weekdays">;

const DEFAULTS: Record<LocaleCode, ResolvedLabels> = {
  en: {
    previousMonth: "Previous month",
    nextMonth: "Next month",
    previousYear: "Previous year",
    nextYear: "Next year",
    previousYears: "Previous years",
    nextYears: "Next years",
    today: "Today",
    clear: "Clear",
    chooseDate: "Choose a date",
    chooseMonth: "choose month",
    chooseYear: "choose year",
    clearDate: "Clear date",
    clearRange: "Clear date range",
    calendarSystem: "Calendar system",
    bs: "BS",
    ad: "AD",
    invalidDate: "Invalid date",
    invalidRange: "Invalid date range",
  },
  ne: {
    previousMonth: "अघिल्लो महिना",
    nextMonth: "अर्को महिना",
    previousYear: "अघिल्लो वर्ष",
    nextYear: "अर्को वर्ष",
    previousYears: "अघिल्ला वर्षहरू",
    nextYears: "पछिल्ला वर्षहरू",
    today: "आज",
    clear: "खाली गर्नुहोस्",
    chooseDate: "मिति छान्नुहोस्",
    chooseMonth: "महिना छान्नुहोस्",
    chooseYear: "वर्ष छान्नुहोस्",
    clearDate: "मिति खाली गर्नुहोस्",
    clearRange: "मिति अवधि खाली गर्नुहोस्",
    calendarSystem: "पात्रो प्रणाली",
    bs: "विक्रम सम्वत",
    ad: "ईस्वी",
    invalidDate: "मिति मान्य छैन",
    invalidRange: "मिति अवधि मान्य छैन",
  },
};

export function resolveLabels(
  locale: LocaleCode,
  overrides: Partial<CalendarLabels> | undefined,
): ResolvedLabels {
  return { ...DEFAULTS[locale], ...overrides };
}
