import type { LocaleDefinition, Weekday } from "../types";

export const MIN_BS_YEAR = 1975;
export const MAX_BS_YEAR = 2090;
/** Last year published by the official calendar committee. Later years are projections. */
export const LAST_OFFICIAL_BS_YEAR = 2083;
export const MONTHS_IN_YEAR = 12;
export const MS_PER_DAY = 86_400_000;
export const DATA_VERSION = "2026.12.1";

export const MIN_BS: Readonly<{ year: number; month: number; day: number }> = {
  year: MIN_BS_YEAR,
  month: 1,
  day: 1,
};
export const MAX_BS: Readonly<{ year: number; month: number; day: number }> = {
  year: MAX_BS_YEAR,
  month: 12,
  day: 30,
};

export const EN_LOCALE: Required<LocaleDefinition> = {
  code: "en",
  months: [
    "Baishakh",
    "Jestha",
    "Ashadh",
    "Shrawan",
    "Bhadra",
    "Ashwin",
    "Kartik",
    "Mangsir",
    "Poush",
    "Magh",
    "Falgun",
    "Chaitra",
  ],
  monthsShort: ["Bai", "Jes", "Ash", "Shr", "Bha", "Asw", "Kar", "Man", "Pou", "Mag", "Fal", "Cha"],
  weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  weekdaysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  weekdaysMin: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  gregorianMonths: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  gregorianMonthsShort: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
};

export const NE_LOCALE: Required<LocaleDefinition> = {
  code: "ne",
  months: [
    "वैशाख",
    "जेठ",
    "असार",
    "साउन",
    "भदौ",
    "असोज",
    "कात्तिक",
    "मंसिर",
    "पुस",
    "माघ",
    "फागुन",
    "चैत",
  ],
  monthsShort: ["वै", "जे", "असा", "सा", "भ", "असो", "का", "मं", "पु", "मा", "फा", "चै"],
  weekdays: ["आइतबार", "सोमबार", "मङ्गलबार", "बुधबार", "बिहिबार", "शुक्रबार", "शनिबार"],
  weekdaysShort: ["आइत", "सोम", "मङ्गल", "बुध", "बिहि", "शुक्र", "शनि"],
  weekdaysMin: ["आ", "सो", "म", "बु", "बि", "शु", "श"],
  gregorianMonths: [
    "जनवरी",
    "फेब्रुअरी",
    "मार्च",
    "अप्रिल",
    "मे",
    "जुन",
    "जुलाई",
    "अगस्ट",
    "सेप्टेम्बर",
    "अक्टोबर",
    "नोभेम्बर",
    "डिसेम्बर",
  ],
  gregorianMonthsShort: [
    "जन",
    "फेब",
    "मार्च",
    "अप्रि",
    "मे",
    "जुन",
    "जुला",
    "अग",
    "सेप",
    "अक्टो",
    "नोभे",
    "डिसे",
  ],
};

export const LOCALES: Readonly<Record<"en" | "ne", Required<LocaleDefinition>>> = {
  en: EN_LOCALE,
  ne: NE_LOCALE,
};

export const DEFAULT_WEEK_START: Weekday = 0;
