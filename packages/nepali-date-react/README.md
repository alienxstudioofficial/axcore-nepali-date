# @axcore/nepali-date-react

Accessible Nepali (BS) and English (AD) date pickers for React 18.2 and later. Light and dark themes, full keyboard support, native form support, and no UI framework required.

![Nepali calendar with matching AD days](https://raw.githubusercontent.com/alienxstudioofficial/axcore-nepali-date/main/.github/preview.png)

## Install

```bash
npm install @axcore/nepali-date @axcore/nepali-date-react
```

## Quick start

```tsx
import { useState } from "react";
import { NepaliDatePicker, type SelectedDate } from "@axcore/nepali-date-react";
import "@axcore/nepali-date-react/styles.css";

export function BirthDate() {
  const [date, setDate] = useState<SelectedDate | null>(null);
  return <NepaliDatePicker value={date} onChange={setDate} locale="ne" />;
}
```

A `SelectedDate` always holds both calendars: `date.bs` and `date.ad`. Create one with `fromBs`, `fromAd` or `fromNepaliDate`:

```tsx
import { NepaliDatePicker, fromAd } from "@axcore/nepali-date-react";

<NepaliDatePicker defaultValue={fromAd({ year: 2026, month: 12, day: 17 })} />;
```

**Contents:** [Components](#components) · [Common props](#common-props) · [Ranges](#ranges) · [Text input](#text-input) · [Forms](#forms) · [Next.js](#nextjs-and-server-rendering) · [Theming](#theming) · [Hooks](#hooks) · [Accessibility](#accessibility) · [Size](#size)

## Components

| Component                | Use it for                                                 |
| ------------------------ | ---------------------------------------------------------- |
| `NepaliDatePicker`       | Picking a BS date                                          |
| `EnglishDatePicker`      | Picking an AD date                                         |
| `DualDatePicker`         | Picking in either calendar, with a BS/AD switch            |
| `DateRangePicker`        | Start and end dates, with presets                          |
| `DateInput`              | Typing a date                                              |
| `NepaliCalendar`         | A calendar that is always visible                          |
| `DatePicker`, `Calendar` | The building blocks, with a `calendar="BS"` or `"AD"` prop |

## Common props

| Prop                                                      | Purpose                                                                                       |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `value`, `defaultValue`, `onChange`                       | Controlled or uncontrolled value                                                              |
| `locale`                                                  | `"en"` or `"ne"`. Set it for the whole app with `setDefaultLocale` from `@axcore/nepali-date` |
| `minDate`, `maxDate`                                      | Limits                                                                                        |
| `disabledDates`, `disabledWeekdays`, `isDateDisabled`     | Days that cannot be picked                                                                    |
| `displayFormat`, `placeholder`                            | Text on the button                                                                            |
| `showSecondaryDate`                                       | Shows the other calendar's day in each cell                                                   |
| `weekStartsOn`                                            | `0` for Sunday to `6` for Saturday                                                            |
| `disabled`, `readOnly`, `loading`, `error`, `clearable`   | States                                                                                        |
| `open`, `defaultOpen`, `onOpenChange`                     | Control the popover                                                                           |
| `size`, `theme`                                           | `"sm"`, `"md"`, `"lg"` and `"light"`, `"dark"`, `"auto"`                                      |
| `renderDay`, `renderHeader`, `renderFooter`, `renderIcon` | Your own markup                                                                               |
| `labels`                                                  | Your own wording                                                                              |
| `timeZone`                                                | Decides which day is today. Defaults to `Asia/Kathmandu`                                      |

`onChange` also receives a context with ready-made text. Both arguments are `null` when the date is cleared:

```tsx
<NepaliDatePicker
  onChange={(date, context) => {
    if (context) console.log(context.formattedBs, context.formattedAd);
  }}
/>
```

Switching calendars in `DualDatePicker` never changes the selected day. It calls `onCalendarChange`, not `onChange`.

## Ranges

```tsx
import { useState } from "react";
import { DateRangePicker, type DateRange } from "@axcore/nepali-date-react";

export function Stay() {
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  return (
    <DateRangePicker
      value={range}
      onChange={(next, { days }) => {
        setRange(next);
        console.log(days);
      }}
      maxRangeLength={30}
      presets={["last7", "last30", "thisMonth"]}
    />
  );
}
```

- `minRangeLength` and `maxRangeLength` count both ends. Add `exclusive` to count nights instead of days.
- `presets` accepts `today`, `yesterday`, `last7`, `last30`, `thisMonth`, `lastMonth`, `thisYear` and `custom`. Pass `false` to hide them, or `presetLabels` to rename them.

## Text input

```tsx
import { DateInput } from "@axcore/nepali-date-react";

<DateInput
  calendar="BS"
  name="issued"
  format="YYYY-MM-DD"
  onValidityChange={(valid, message) => console.log(valid, message)}
/>;
```

It reads `2083-9-2`, `20830902` and `२०८३-०९-०२`. Text is tidied up when the user leaves the field, never while they type.

## Forms

Give a picker a `name` and it submits `YYYY-MM-DD` in the calendar being shown. A range submits `start,end`. `required`, disabled fields and form reset work as they do for native inputs. Label a picker with `<label htmlFor>` and a matching `id`, or with `ariaLabel`.

With React Hook Form:

```tsx
<Controller
  name="date"
  control={control}
  render={({ field, fieldState }) => (
    <NepaliDatePicker {...field} error={fieldState.error?.message} />
  )}
/>
```

To send a date to an API, use the AD date: `adToIso(date.ad)` from `@axcore/nepali-date`.

## Next.js and server rendering

The package is marked `"use client"` and renders on the server without hydration mismatches. No `transpilePackages` entry is needed. Import `styles.css` in your root layout or next to the component, and call helpers such as `fromBs` from client components.

## Theming

Set CSS variables on `:root` or any parent element:

```css
:root {
  --axnd-primary: #0f62fe;
  --axnd-radius: 8px;
}
```

| Variables                                                                 | Control                                    |
| ------------------------------------------------------------------------- | ------------------------------------------ |
| `--axnd-primary`, `--axnd-primary-fg`, `--axnd-primary-soft`              | Selected day, its text, and the range tint |
| `--axnd-bg`, `--axnd-fg`, `--axnd-muted`, `--axnd-border`, `--axnd-hover` | Surfaces and text                          |
| `--axnd-danger`, `--axnd-shadow`, `--axnd-radius`, `--axnd-font`          | Errors, shadow, corners and font           |

A value applies to both light and dark themes, so scope it if they should differ.

For single parts, pass `classNames` or `styles`, for example `classNames={{ day: "my-day", selected: "my-selected" }}`. With `unstyled`, the built-in look is removed and only the behaviour and accessibility remain.

## Hooks

| Hook                                | Gives you                                 |
| ----------------------------------- | ----------------------------------------- |
| `useNepaliDate`, `useGregorianDate` | A date in state, set from BS or AD input  |
| `useDateRange`                      | A range in state, with a clear function   |
| `useCalendar`                       | The visible month, with previous and next |
| `useDateConversion`                 | One input as both BS and AD               |
| `useDateFormatter`                  | Formatted text for a date                 |

## Accessibility

| Key                      | Action                                      |
| ------------------------ | ------------------------------------------- |
| Arrow keys               | Move by day or week, skipping disabled days |
| Home / End               | Start / end of the week                     |
| Page Up / Page Down      | Previous / next month; hold Shift for years |
| Enter / Space            | Select                                      |
| Escape                   | Leave the month or year list, then close    |
| Arrow Down on the button | Open                                        |

Every day has a full spoken label, errors are announced, focus returns to the button on close, and reduced-motion settings are respected. The popover opens above all other content, stays on screen, and becomes a bottom sheet on phones.

## Size

Minified and gzipped, including the date engine and without React. Components you do not import are left out.

| Import             | Size    |
| ------------------ | ------- |
| `DateInput`        | 5.7 KB  |
| `NepaliCalendar`   | 8.8 KB  |
| `NepaliDatePicker` | 11.4 KB |
| Everything         | 16.3 KB |
| `styles.css`       | 2.6 KB  |

## Supported years

BS 1975 to 2090. Years after 2083 are projections until the official calendar is published; see [calendar accuracy](https://github.com/alienxstudioofficial/axcore-nepali-date#calendar-accuracy).

## License

MIT
