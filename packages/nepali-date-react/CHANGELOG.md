# @axcore/nepali-date-react

## 0.2.0

### Minor Changes

- 1322d41: Core: `formatBs` weekday tokens (`dddd`, `ddd`, `dd`, `d`) now name the real weekday. They previously read the BS date as a Gregorian one. The short Nepali label for Friday is now distinct from Saturday.

  React: pickers use the top layer and stay on screen, add month/year lists, full keyboard navigation, `showSecondaryDate`, `presetLabels`, controlled `open`, `onBlur`, forwarded refs and native `required`/reset support. Fixes a crash with custom headers at year ends, stale months, ignored theme variables and `classNames` states, text rewritten while typing, and a wrong "today" outside the supported range. Disabled pickers are no longer submitted with forms, and `classNames.root` no longer also applies to the calendar inside a picker. Pickers respect an associated `<label>`, Escape keeps working after navigation in Safari and at the calendar limits, and typings work with early React 18 type packages.

### Patch Changes

- 1322d41: Calendar data: corrected month lengths in BS 1977, 1989, 1993, 2026, 2027, 2035, 2039 and 2062, which shifted 248 days by one.

  The calendar now runs through BS 2090. Years after `LAST_OFFICIAL_BS_YEAR` (2083) are projections.

  New: `fromNow`, `toNow`, `from`, `to`, `formatRelative`, `isToday`, `differenceInMonths`, `differenceInYears`, `NepaliDate.extend` for plugins, and `setDefaultLocale`, which the React components also follow.

  Core: tagged dates are validated, so an impossible day throws instead of producing a wrong result. Predicates return `false` for null, fractional times and months throw `InvalidDateError`, and `toSerial` no longer walks the whole calendar table. AD dates use Nepali month and weekday names in the `ne` locale, every short BS month name is unique, `NepaliDate` prints as ISO text, and `version` always matches the package.

  Both packages tree-shake fully: apps ship only the functions and components they import. Error names survive minification.

  React: AD calendars are fully translated in the `ne` locale, a `required` range needs both ends, `styles.css` resolves in TypeScript, and `CalendarKind` and `Weekday` are exported.

  Both: every optional prop and option accepts `undefined`, so wrappers compile with `exactOptionalPropertyTypes`.

- Updated dependencies [1322d41]
- Updated dependencies [1322d41]
  - @axcore/nepali-date@0.2.0
