---
"@axcore/nepali-date": minor
"@axcore/nepali-date-react": patch
---

Calendar data: corrected month lengths in BS 2026, 2027, 2035 and 2039, which shifted 124 days by one.

The calendar now runs through BS 2090. Years after `LAST_OFFICIAL_BS_YEAR` (2083) are projections.

New: `fromNow`, `toNow`, `from`, `to`, `formatRelative`, `isToday`, `differenceInMonths`, `differenceInYears`, `NepaliDate.extend` for plugins, and `setDefaultLocale`, which the React components also follow.

Core: tagged dates are validated, so an impossible day throws instead of producing a wrong result. Predicates return `false` for null, fractional times and months throw `InvalidDateError`, and `toSerial` no longer walks the whole calendar table. AD dates use Nepali month and weekday names in the `ne` locale, every short BS month name is unique, `NepaliDate` prints as ISO text, and `version` always matches the package.

Both packages tree-shake fully: apps ship only the functions and components they import. Error names survive minification.

React: AD calendars are fully translated in the `ne` locale, a `required` range needs both ends, `styles.css` resolves in TypeScript, and `CalendarKind` and `Weekday` are exported.

Both: every optional prop and option accepts `undefined`, so wrappers compile with `exactOptionalPropertyTypes`.
