---
"@axcore/nepali-date": patch
"@axcore/nepali-date-react": minor
---

Core: `formatBs` weekday tokens (`dddd`, `ddd`, `dd`, `d`) now name the real weekday. They previously read the BS date as a Gregorian one. The short Nepali label for Friday is now distinct from Saturday.

React: pickers use the top layer and stay on screen, add month/year lists, full keyboard navigation, `showSecondaryDate`, `presetLabels`, controlled `open`, `onBlur`, forwarded refs and native `required`/reset support. Fixes a crash with custom headers at year ends, stale months, ignored theme variables and `classNames` states, text rewritten while typing, and a wrong "today" outside the supported range. Disabled pickers are no longer submitted with forms, and `classNames.root` no longer also applies to the calendar inside a picker. Pickers respect an associated `<label>`, Escape keeps working after navigation in Safari and at the calendar limits, and typings work with early React 18 type packages.
