![Nepali dates, built right. Bikram Sambat engine and React date pickers for TypeScript.](.github/thumbnail.png)

# Nepali Date

[![CI](https://github.com/alienxstudioofficial/axcore-nepali-date/actions/workflows/ci.yml/badge.svg)](https://github.com/alienxstudioofficial/axcore-nepali-date/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Bikram Sambat (BS) and Gregorian (AD) dates for TypeScript: a small date engine with no dependencies, and accessible React date pickers built on it.

## Packages

| Package                                                   | What it does                                          | Size        |
| --------------------------------------------------------- | ----------------------------------------------------- | ----------- |
| [`@axcore/nepali-date`](packages/nepali-date)             | Convert, format, parse, compare and calculate dates   | from 1.3 KB |
| [`@axcore/nepali-date-react`](packages/nepali-date-react) | Date pickers, ranges, calendars, text input and hooks | from 5.7 KB |

Sizes are minified and gzipped for a single import, without React. Your app only ships what it imports.

## Quick start

### Any JavaScript or TypeScript project

```bash
npm install @axcore/nepali-date
```

```ts
import { NepaliDate, adToBs, formatBs } from "@axcore/nepali-date";

const bs = adToBs("2026-12-17"); // { year: 2083, month: 9, day: 2 }
formatBs(bs, "DD MMMM YYYY", { locale: "ne" }); // "०२ पुस २०८३"

NepaliDate.today("Asia/Kathmandu").addMonths(1).format("D MMMM YYYY");
```

### React

```bash
npm install @axcore/nepali-date @axcore/nepali-date-react
```

```tsx
import { useState } from "react";
import { NepaliDatePicker, type SelectedDate } from "@axcore/nepali-date-react";
import "@axcore/nepali-date-react/styles.css";

export function BirthDate() {
  const [date, setDate] = useState<SelectedDate | null>(null);
  return <NepaliDatePicker value={date} onChange={setDate} locale="ne" />;
}
```

![The playground, showing a Nepali calendar with matching AD days](.github/preview.png)

## Features

- **Conversion** between BS and AD for 116 years, BS 1975–2090
- **Nepali and English** month names, weekdays, digits and relative time ("हिजो", "2 weeks ago")
- **Calculations** with days, months and years, including ages
- **Explicit time zones**, so a date never shifts by a day because of the machine it runs on
- **React components** with keyboard and screen-reader support, dark mode, theming and form integration
- **Strict types** with no `any`, tested on TypeScript 5.0 and later

## Calendar accuracy

| Years                           | Source                                                                                                            |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| BS 1975–2083 (to 13 April 2027) | Published years. Matches the `nepali-datetime` and `django-bikram-sambat` tables, except Baishakh and Jestha 2062 |
| BS 2084–2090 (to 13 April 2034) | **Projected.** The official calendar for these years is not out yet, so a date can be a day off                   |

Nepal's calendar is published one year at a time, and existing tables disagree about future years. The exported `LAST_OFFICIAL_BS_YEAR` marks where projections begin. Take care with contracts, loans and other exact future dates beyond it.

One published year differs between sources: Baishakh 2062 has 30 days here, as in [Hamro Patro](https://www.hamropatro.com/calendar/2062/1) and most libraries. The two tables above give it 31, which shifts 14 May to 14 June 2005 by a day.

Found a wrong date? Please [open an issue](https://github.com/alienxstudioofficial/axcore-nepali-date/issues) with the BS date, the AD date and a photo or link of the printed patro.

## Development

You need Node 22.18 or later and pnpm 12.

```bash
pnpm install
pnpm dev     # playground with every component and copyable code
pnpm check   # format, lint, types, tests, build, size limits and package contents
```

Browser tests run in Chromium, Firefox and WebKit:

```bash
pnpm exec playwright install
pnpm --filter @axcore/nepali-date-playground test:e2e
```

```text
packages/nepali-date         date engine, no dependencies
packages/nepali-date-react   React components, depends on the engine
apps/playground              Next.js gallery and browser tests
scripts                      size, package and build checks
```

### Contributing

1. Create a branch and make the change with a test.
2. Run `pnpm check`.
3. Run `pnpm changeset` and describe the change for users.
4. Open a pull request.

Changes to the calendar table need a link to the published source and two reviewers.

## License

[MIT](LICENSE)
