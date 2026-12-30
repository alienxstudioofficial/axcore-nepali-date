# @axcore/nepali-date

Convert, format, parse and calculate Bikram Sambat (BS) and Gregorian (AD) dates. No dependencies, fully typed, from 1.3 KB. Works in browsers, Node.js, server components and edge runtimes.

Using React? See [`@axcore/nepali-date-react`](https://github.com/alienxstudioofficial/axcore-nepali-date/tree/main/packages/nepali-date-react) for date pickers.

## Install

```bash
npm install @axcore/nepali-date
```

## Quick start

```ts
import { NepaliDate, adToBs, bsToAd, formatBs } from "@axcore/nepali-date";

adToBs("2026-12-17"); // { year: 2083, month: 9, day: 2 }
bsToAd("2083-09-02"); // { year: 2026, month: 12, day: 17 }
formatBs({ year: 2083, month: 9, day: 2 }, "dddd, D MMMM YYYY", { locale: "ne" }); // "बिहिबार, २ पुस २०८३"

const date = NepaliDate.fromAD("2026-12-17");
date.addMonths(1).toISOString(); // "2083-10-02"
date.toISOString("AD"); // "2026-12-17"
```

Use the functions when you need one conversion and the smallest bundle. Use `NepaliDate` when you want to chain several steps. Both give the same results, and months always start at 1.

**Contents:** [NepaliDate](#nepalidate) · [Formatting](#formatting) · [Parsing](#parsing) · [Relative time and ages](#relative-time-and-ages) · [Language](#language) · [Time zones](#time-zones) · [Plugins](#plugins) · [All functions](#all-functions) · [Errors](#errors) · [Supported years](#supported-years) · [Size](#size)

## NepaliDate

An immutable date. Every calculation returns a new one.

```ts
const date = NepaliDate.fromBS("2083-09-02");

date.bs; // { year: 2083, month: 9, day: 2 }
date.ad; // { year: 2026, month: 12, day: 17 }
date.getWeekday(); // 4, where Sunday is 0
date.addDays(5).subtractMonths(1).getLastDayOfMonth();
date.isBefore(NepaliDate.today("Asia/Kathmandu"));
```

| Create from             | Call                                                                    |
| ----------------------- | ----------------------------------------------------------------------- |
| BS or AD date           | `NepaliDate.fromBS("2083-09-02")`, `NepaliDate.fromAD("2026-12-17")`    |
| Today                   | `NepaliDate.today("Asia/Kathmandu")`                                    |
| `Date` or timestamp     | `NepaliDate.fromDate(date, zone)`, `NepaliDate.fromTimestamp(ms, zone)` |
| Text in either calendar | `NepaliDate.parse(text, { calendar: "BS" })`                            |

`toJSON()` writes the BS date. To store a date in a database, prefer `date.toISOString("AD")`.

## Formatting

| Token  | Output | Token  | Output              |
| ------ | ------ | ------ | ------------------- |
| `YYYY` | 2083   | `DD`   | 02                  |
| `YY`   | 83     | `D`    | 2                   |
| `MMMM` | Poush  | `dddd` | Thursday            |
| `MMM`  | Pou    | `ddd`  | Thu                 |
| `MM`   | 09     | `dd`   | 04 (weekday number) |
| `M`    | 9      | `d`    | 4 (weekday number)  |

Put plain text in square brackets: `"D MMMM [at noon]"`.

```ts
date.format("D MMMM YYYY"); // "2 Poush 2083"
date.format("D MMMM YYYY", { locale: "ne" }); // "२ पुस २०८३"
date.format("D MMMM YYYY", { locale: "ne", numberingSystem: "latn" }); // "2 पुस 2083"
date.format("D MMMM YYYY", { calendar: "AD" }); // "17 December 2026"
```

For another language, pass your own `LocaleDefinition` as `locale`.

## Parsing

```ts
import { parseBsDate, parseDate } from "@axcore/nepali-date";

parseBsDate("2083-9-2"); // { year: 2083, month: 9, day: 2 }
parseBsDate("२०८३/०९/०२"); // the same date
parseBsDate("2083-9-2", { mode: "strict" }); // throws: strict needs YYYY-MM-DD
parseDate("2026-12-17", { calendar: "AD" }); // { calendar: "AD", date: { … } }
```

Text may use `-`, `/` or `.`. Without `calendar`, `parseDate` throws when the text is a valid date in both calendars; it never guesses.

## Relative time and ages

```ts
const due = NepaliDate.fromBS("2083-09-05"); // three days from now in these examples

due.fromNow("Asia/Kathmandu"); // "in 3 days"
due.fromNow("Asia/Kathmandu", { locale: "ne" }); // "३ दिनमा"
due.isToday("Asia/Kathmandu"); // false

const birth = NepaliDate.fromBS("2050-09-02");
due.differenceInYears(birth); // 33, an age in BS years
due.differenceInMonths(birth); // whole BS months; pass "AD" for Gregorian months
```

`from(other)` and `to(other)` compare two dates. The wording comes from the platform's `Intl.RelativeTimeFormat`, so it can differ slightly between browsers.

## Language

Pass `locale: "ne"` or `"en"` to any call, or set a default once when your app starts:

```ts
import { setDefaultLocale } from "@axcore/nepali-date";

setDefaultLocale("ne");
```

The default also applies to the React components. It is shared by the whole process, so a server with users in several languages should pass `locale` instead.

## Time zones

A BS or AD date has no time and no time zone. You only choose a zone when a clock is involved, and always explicitly:

```ts
import { adToTimestamp, timestampToAd } from "@axcore/nepali-date";

timestampToAd(Date.now(), "Asia/Kathmandu"); // the AD date in Nepal right now
adToTimestamp({ year: 2026, month: 12, day: 17 }, { timeZone: "Asia/Kathmandu", hour: 9 });
```

## Plugins

Add your own methods to `NepaliDate`, with full type support:

```ts
import { NepaliDate } from "@axcore/nepali-date";

declare module "@axcore/nepali-date" {
  interface NepaliDate {
    fiscalYear(): string;
  }
}

NepaliDate.extend((target) => {
  target.prototype.fiscalYear = function () {
    const start = this.bs.month >= 4 ? this.bs.year : this.bs.year - 1;
    return `${start}/${(start + 1) % 100}`;
  };
});

NepaliDate.fromBS("2083-09-02").fiscalYear(); // "2083/84"
```

Plugins change `NepaliDate` for the whole app. Libraries should export plain functions instead.

## All functions

| Group           | Functions                                                                                                                                     |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Convert         | `adToBs` `bsToAd` `toResolvedDate` `adToIso` `bsToIso`                                                                                        |
| Format          | `formatBs` `formatAd` `formatDate` `toNepaliNumerals` `toEnglishNumerals`                                                                     |
| Parse and check | `parseBsDate` `parseAdDate` `parseDate` `isValidBsDate` `isValidAdDate`                                                                       |
| Calculate       | `addDays` `addMonths` `addYears` `subtractDays` `subtractMonths` `subtractYears`                                                              |
| Difference      | `differenceInDays` `differenceInMonths` `differenceInYears` `daysBetween`                                                                     |
| Compare         | `isBefore` `isAfter` `isEqual` `isBetween` `isSameDay` `isSameMonth` `isSameYear` `compareDates`                                              |
| Relative        | `fromNow` `formatRelative` `isToday`                                                                                                          |
| Month and year  | `getFirstDayOfMonth` `getLastDayOfMonth` `getFirstDayOfYear` `getLastDayOfYear` `getDaysInMonth` `getDaysInYear` `getMonthIndex` `getWeekday` |
| Calendar grid   | `getCalendarMonth` `getBsMonthMatrix` `getAdMonthMatrix` `toCalendarDay`                                                                      |
| Time zone       | `timestampToAd` `adToTimestamp` `adToJSDate` `adFromJSDate`                                                                                   |
| Settings        | `setDefaultLocale` `getDefaultLocale`                                                                                                         |

### BS or AD?

`{ year: 2026, month: 1, day: 1 }` is a valid date in both calendars, so tell the functions which one you mean:

```ts
import { addDays, isBefore } from "@axcore/nepali-date";

addDays({ year: 2083, month: 9, day: 2 }, 5); // add and subtract read plain objects as BS
addDays({ year: 2026, month: 12, day: 17 }, 5, "AD");

// Everything else needs a NepaliDate, a tagged date or a calendar argument.
isBefore(
  { calendar: "BS", date: { year: 2083, month: 9, day: 2 } },
  { calendar: "AD", date: { year: 2026, month: 12, day: 25 } },
); // true
```

Adding months keeps the day where possible and otherwise uses the last day of the shorter month.

## Errors

Invalid input throws; it is never silently corrected. The `isValid…` functions return `false` instead.

| Error                       | Thrown when                                                            |
| --------------------------- | ---------------------------------------------------------------------- |
| `InvalidDateError`          | The date does not exist or the text is malformed                       |
| `UnsupportedDateRangeError` | The date is outside the supported years. It extends `InvalidDateError` |
| `InvalidCalendarError`      | `parseDate` cannot tell BS from AD                                     |
| `InvalidDateRangeError`     | A range ends before it starts                                          |
| `InvalidFormatError`        | A format pattern has an unknown token                                  |

All of them extend `NepaliDateError`.

## Supported years

BS 1975-01-01 to 2090-12-30, which is AD 1918-04-13 to 2034-04-13.

> **BS 2084–2090 are projections.** The official calendar is published one year at a time. A date after 13 April 2027 can be a day off until that year is published and you upgrade. Compare with `LAST_OFFICIAL_BS_YEAR` (2083) where an exact future date matters.

See [calendar accuracy](https://github.com/alienxstudioofficial/axcore-nepali-date#calendar-accuracy) for details.

## Size

Minified and gzipped. Functions you do not import are left out.

| Import             | Size   |
| ------------------ | ------ |
| `toNepaliNumerals` | 0.2 KB |
| `adToBs`           | 1.3 KB |
| `formatBs`         | 2.2 KB |
| Everything         | 6.5 KB |

## License

MIT
