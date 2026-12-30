import { forwardRef, useState } from "react";
import {
  addDays,
  getDefaultLocale,
  getFirstDayOfMonth,
  getLastDayOfMonth,
  getLastDayOfYear,
  getWeekday,
  subtractMonths,
  toNepaliNumerals,
  type CalendarDate,
  type CalendarKind,
} from "@axcore/nepali-date";
import {
  currentDate,
  dayKey,
  formatSelected,
  fromAd,
  fromBs,
  lastSupportedDate,
  makeContext,
  serialOf,
} from "../adapters";
import { useFormReset } from "../hooks/internal";
import { resolveLabels } from "../labels";
import type { DateRange, DateRangePickerProps, DateValue, PresetKey, SelectedDate } from "../types";
import { cx } from "../utils";
import { Calendar } from "./Calendar";
import { PickerFrame, calendarProps, usePickerState } from "./PickerFrame";

const EMPTY_RANGE: DateRange = { start: null, end: null };
const DEFAULT_PRESETS: readonly PresetKey[] = [
  "today",
  "yesterday",
  "last7",
  "last30",
  "thisMonth",
  "lastMonth",
  "thisYear",
  "custom",
];
const PRESET_LABELS: Record<"en" | "ne", Record<PresetKey, string>> = {
  en: {
    today: "Today",
    yesterday: "Yesterday",
    last7: "Last 7 days",
    last30: "Last 30 days",
    thisMonth: "This month",
    lastMonth: "Last month",
    thisYear: "This year",
    custom: "Custom range",
  },
  ne: {
    today: "आज",
    yesterday: "हिजो",
    last7: "पछिल्ला ७ दिन",
    last30: "पछिल्ला ३० दिन",
    thisMonth: "यही महिना",
    lastMonth: "अघिल्लो महिना",
    thisYear: "यही वर्ष",
    custom: "आफ्नै अवधि",
  },
};

function fromCalendar(value: CalendarDate): SelectedDate {
  return value.calendar === "BS" ? fromBs(value.date) : fromAd(value.date);
}

/** The last supported day stands in for a period end that lies beyond the supported calendar. */
function periodEnd(resolve: () => CalendarDate): SelectedDate {
  try {
    return fromCalendar(resolve());
  } catch {
    return lastSupportedDate();
  }
}

function makePreset(key: PresetKey, calendar: CalendarKind, today: SelectedDate): DateRange {
  const tagged = today.toCalendar(calendar);
  const daysAgo = (days: number) => fromCalendar(addDays(tagged, -days));
  switch (key) {
    case "today":
      return { start: today, end: today };
    case "yesterday":
      return { start: daysAgo(1), end: daysAgo(1) };
    case "last7":
      return { start: daysAgo(6), end: today };
    case "last30":
      return { start: daysAgo(29), end: today };
    case "thisMonth":
      return {
        start: fromCalendar(getFirstDayOfMonth(tagged)),
        end: periodEnd(() => getLastDayOfMonth(tagged)),
      };
    case "lastMonth": {
      const prior = subtractMonths(getFirstDayOfMonth(tagged), 1);
      return { start: fromCalendar(prior), end: fromCalendar(getLastDayOfMonth(prior)) };
    }
    case "thisYear":
      return {
        start: fromCalendar({ calendar, date: { year: tagged.date.year, month: 1, day: 1 } }),
        end: periodEnd(() => getLastDayOfYear(tagged)),
      };
    case "custom":
      return EMPTY_RANGE;
  }
}

/** Popover range picker. The ref points at the trigger button. */
export const DateRangePicker = /* @__PURE__ */ forwardRef<HTMLButtonElement, DateRangePickerProps>(
  function DateRangePicker(props, forwardedRef) {
    const {
      locale = getDefaultLocale(),
      numberingSystem,
      unstyled = false,
      error = false,
      value: valueProp,
      defaultValue = EMPTY_RANGE,
      onChange,
      onPreset,
      minDate,
      maxDate,
      timeZone = "Asia/Kathmandu",
      displayFormat = "DD MMMM YYYY",
      exclusive = false,
      minRangeLength = 1,
      maxRangeLength = Number.POSITIVE_INFINITY,
      presets = DEFAULT_PRESETS,
      presetLabels,
    } = props;
    const [internalRange, setInternalRange] = useState<DateRange>(defaultValue);
    const range = valueProp !== undefined ? valueProp : internalRange;
    const picker = usePickerState(props, range.end ?? range.start, forwardedRef);
    const { calendar, open } = picker;
    const [hoverDate, setHoverDate] = useState<SelectedDate | null>(null);
    const [lengthError, setLengthError] = useState(false);
    const labels = resolveLabels(locale, props.labels);
    const triggerLabel = locale === "ne" ? "मिति अवधि छान्नुहोस्" : "Select a date range";

    useFormReset(picker.triggerRef, () => {
      setInternalRange(defaultValue);
      setLengthError(false);
    });

    const rangeLength = (start: SelectedDate, end: SelectedDate) =>
      serialOf(end) - serialOf(start) + (exclusive ? 0 : 1);
    const lengthAllowed = (start: SelectedDate, end: SelectedDate) => {
      const length = rangeLength(start, end);
      return length >= minRangeLength && length <= maxRangeLength;
    };

    const contextOf = (date: DateValue) => (date ? makeContext(date, calendar, locale) : null);

    function commit(next: DateRange) {
      setLengthError(false);
      setHoverDate(null);
      if (valueProp === undefined) setInternalRange(next);
      onChange?.(next, {
        start: contextOf(next.start),
        end: contextOf(next.end),
        days: next.start && next.end ? rangeLength(next.start, next.end) : null,
      });
    }

    function select(date: SelectedDate) {
      if (!range.start || range.end || serialOf(date) < serialOf(range.start)) {
        commit({ start: date, end: null });
      } else if (lengthAllowed(range.start, date)) {
        commit({ start: range.start, end: date });
        picker.closeAndFocus();
      } else {
        setLengthError(true);
      }
    }

    function clear() {
      commit(EMPTY_RANGE);
      props.onClear?.();
      picker.closeAndFocus();
    }

    function endpointAllowed(date: SelectedDate): boolean {
      const serial = serialOf(date);
      return !(
        (minDate && serial < serialOf(minDate)) ||
        (maxDate && serial > serialOf(maxDate)) ||
        props.disabledDates?.some((disabled) => serialOf(disabled) === serial) ||
        props.disabledWeekdays?.includes(getWeekday(date.toCalendar(calendar))) ||
        props.isDateDisabled?.(date, calendar)
      );
    }

    function renderPresets() {
      if (!presets || presets.length === 0) return null;
      const today = currentDate(timeZone);
      return (
        <div className={unstyled ? undefined : "axnd-presets"}>
          {presets.map((key) => {
            const next = key === "custom" ? EMPTY_RANGE : today && makePreset(key, calendar, today);
            const { start = null, end = null } = next ?? {};
            const allowed =
              key === "custom" ||
              (start !== null &&
                end !== null &&
                endpointAllowed(start) &&
                endpointAllowed(end) &&
                lengthAllowed(start, end));
            const active =
              start !== null &&
              dayKey(start) === dayKey(range.start) &&
              dayKey(end) === dayKey(range.end);
            return (
              <button
                type="button"
                key={key}
                className={unstyled ? undefined : cx("axnd-preset", active && "axnd-active")}
                aria-pressed={active}
                disabled={!allowed}
                onClick={() => {
                  if (!next) return;
                  commit(next);
                  if (key !== "custom") picker.closeAndFocus();
                  onPreset?.(key);
                }}
              >
                {presetLabels?.[key] ?? PRESET_LABELS[locale][key]}
              </button>
            );
          })}
        </div>
      );
    }

    const format = (date: SelectedDate) =>
      formatSelected(date, calendar, displayFormat, locale, numberingSystem);
    const text = range.start
      ? `${format(range.start)} – ${range.end ? format(range.end) : "…"}`
      : (props.placeholder ?? triggerLabel);
    const lengthMessage = () => {
      const bounded = Number.isFinite(maxRangeLength);
      if (locale === "ne") {
        const min = toNepaliNumerals(minRangeLength);
        return bounded
          ? `अवधि ${min} देखि ${toNepaliNumerals(maxRangeLength)} दिनको हुनुपर्छ`
          : `अवधि कम्तीमा ${min} दिनको हुनुपर्छ`;
      }
      return bounded
        ? `Range length must be between ${minRangeLength} and ${maxRangeLength} days`
        : `Range length must be at least ${minRangeLength} days`;
    };
    const errorMessage =
      typeof error === "string" && error
        ? error
        : lengthError
          ? lengthMessage()
          : error
            ? labels.invalidRange
            : undefined;

    return (
      <PickerFrame
        props={props}
        picker={picker}
        variant="range"
        text={text}
        hasValue={Boolean(range.start || range.end)}
        formValue={
          // Half a range must not satisfy `required`.
          props.required && !(range.start && range.end)
            ? ""
            : [range.start, range.end]
                .flatMap((date) =>
                  date ? [formatSelected(date, calendar, "YYYY-MM-DD", "en", "latn")] : [],
                )
                .join(",")
        }
        triggerLabel={triggerLabel}
        clearLabel={labels.clearRange}
        dialogLabel={locale === "ne" ? "मिति अवधि" : "Date range"}
        errorMessage={errorMessage}
        onClear={clear}
      >
        <div className={unstyled ? undefined : "axnd-range-body"}>
          {open && renderPresets()}
          <Calendar
            {...calendarProps(props, picker)}
            rangeStart={range.start ?? undefined}
            rangeEnd={range.end ?? undefined}
            previewDate={range.end ? undefined : (hoverDate ?? undefined)}
            rangeExclusive={exclusive}
            onSelect={select}
            onHoverDate={setHoverDate}
            onClear={clear}
          />
        </div>
      </PickerFrame>
    );
  },
);
