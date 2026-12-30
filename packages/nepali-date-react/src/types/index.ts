import type { CSSProperties, ReactNode } from "react";
import type {
  BikramSambatDate,
  CalendarDay,
  CalendarDate,
  CalendarKind,
  FormatOptions,
  GregorianDate,
  LocaleCode,
  NumberingSystem,
  ResolvedDate,
  Weekday,
} from "@axcore/nepali-date";

/** A selected civil day carrying both representations. Calendar switching never changes the day. */
export interface SelectedDate extends ResolvedDate {
  toCalendar(calendar?: CalendarKind): CalendarDate;
}
export type DateValue = SelectedDate | null;
export type PickerSize = "sm" | "md" | "lg";
export type PickerTheme = "light" | "dark" | "auto";

export interface DateChangeContext {
  readonly bs: BikramSambatDate;
  readonly ad: GregorianDate;
  readonly calendar: CalendarKind;
  readonly formatted: string;
  readonly formattedBs: string;
  readonly formattedAd: string;
}
/** Both arguments are null when the date is cleared. Check `context` before reading it. */
export type DateChangeHandler = (value: DateValue, context: DateChangeContext | null) => void;
export type DisabledDatePredicate = (date: SelectedDate, calendar: CalendarKind) => boolean;

export interface ViewMonth {
  readonly year: number;
  readonly month: number;
}
export interface DayRenderContext {
  readonly day: CalendarDay;
  readonly selected: boolean;
  readonly disabled: boolean;
  readonly today: boolean;
  readonly inRange: boolean;
  readonly rangeStart: boolean;
  readonly rangeEnd: boolean;
  readonly preview: boolean;
}
export type DayRenderer = (day: CalendarDay, context: DayRenderContext) => ReactNode;

export interface CalendarClassNames {
  root?: string | undefined;
  header?: string | undefined;
  navButton?: string | undefined;
  monthLabel?: string | undefined;
  table?: string | undefined;
  weekday?: string | undefined;
  week?: string | undefined;
  day?: string | undefined;
  selected?: string | undefined;
  today?: string | undefined;
  disabled?: string | undefined;
  footer?: string | undefined;
  rangeStart?: string | undefined;
  rangeEnd?: string | undefined;
  inRange?: string | undefined;
  rangePreview?: string | undefined;
}
export interface CalendarStyles {
  root?: CSSProperties | undefined;
  header?: CSSProperties | undefined;
  navButton?: CSSProperties | undefined;
  monthLabel?: CSSProperties | undefined;
  table?: CSSProperties | undefined;
  weekday?: CSSProperties | undefined;
  week?: CSSProperties | undefined;
  day?: CSSProperties | undefined;
  selected?: CSSProperties | undefined;
  today?: CSSProperties | undefined;
  disabled?: CSSProperties | undefined;
  footer?: CSSProperties | undefined;
  rangeStart?: CSSProperties | undefined;
  rangeEnd?: CSSProperties | undefined;
  inRange?: CSSProperties | undefined;
  rangePreview?: CSSProperties | undefined;
}

export interface CalendarThemeProps {
  /** Falls back to `setDefaultLocale` from the core package, then to English. */
  readonly locale?: LocaleCode | undefined;
  readonly numberingSystem?: NumberingSystem | undefined;
  readonly weekStartsOn?: Weekday | undefined;
  readonly unstyled?: boolean | undefined;
  /** Shows the matching day of the other calendar inside each cell. */
  readonly showSecondaryDate?: boolean | undefined;
  readonly classNames?: CalendarClassNames | undefined;
  readonly styles?: CalendarStyles | undefined;
  readonly renderIcon?:
    | ((icon: "calendar" | "clear" | "previous" | "next") => ReactNode)
    | undefined;
}

export interface CalendarProps extends CalendarThemeProps {
  readonly calendar: CalendarKind;
  readonly month?: ViewMonth | undefined;
  readonly defaultMonth?: ViewMonth | undefined;
  readonly onMonthChange?: ((month: ViewMonth) => void) | undefined;
  readonly value?: SelectedDate | undefined;
  readonly rangeStart?: SelectedDate | undefined;
  readonly rangeEnd?: SelectedDate | undefined;
  readonly previewDate?: SelectedDate | undefined;
  readonly rangeExclusive?: boolean | undefined;
  readonly onSelect?: ((date: SelectedDate) => void) | undefined;
  readonly onHoverDate?: ((date: SelectedDate | null) => void) | undefined;
  readonly minDate?: SelectedDate | undefined;
  readonly maxDate?: SelectedDate | undefined;
  readonly disabledDates?: readonly SelectedDate[] | undefined;
  readonly disabledWeekdays?: readonly Weekday[] | undefined;
  readonly isDateDisabled?: DisabledDatePredicate | undefined;
  readonly renderDay?: DayRenderer | undefined;
  readonly renderHeader?: ((controls: CalendarHeaderControls) => ReactNode) | undefined;
  readonly showFooter?: boolean | undefined;
  readonly clearable?: boolean | undefined;
  readonly onClear?: (() => void) | undefined;
  readonly renderFooter?: ((controls: CalendarFooterControls) => ReactNode) | undefined;
  readonly labels?: Partial<CalendarLabels> | undefined;
  readonly ariaLabel?: string | undefined;
  readonly timeZone?: string | undefined;
  readonly theme?: PickerTheme | undefined;
  /** Moves focus to the selected day (or today) when the calendar mounts. */
  readonly autoFocus?: boolean | undefined;
}

export interface CalendarFooterControls {
  readonly onToday: () => void;
  readonly onClear?: () => void;
  readonly canClear: boolean;
}
export interface CalendarLabels {
  readonly previousMonth: string;
  readonly nextMonth: string;
  readonly previousYear: string;
  readonly nextYear: string;
  readonly today: string;
  readonly clear: string;
  readonly chooseDate: string;
  readonly months?: readonly string[];
  readonly weekdays?: readonly string[];
  /** Accessible name suffix of the header button that opens the month list. */
  readonly chooseMonth?: string;
  /** Accessible name suffix of the header button that opens the year list. */
  readonly chooseYear?: string;
  readonly previousYears?: string;
  readonly nextYears?: string;
  readonly clearDate?: string;
  readonly clearRange?: string;
  readonly calendarSystem?: string;
  readonly bs?: string;
  readonly ad?: string;
  readonly invalidDate?: string;
  readonly invalidRange?: string;
}

export interface BasePickerProps extends CalendarThemeProps {
  readonly calendar?: CalendarKind | undefined;
  readonly defaultCalendar?: CalendarKind | undefined;
  readonly showCalendarSwitcher?: boolean | undefined;
  readonly onCalendarChange?: ((calendar: CalendarKind) => void) | undefined;
  readonly value?: DateValue | undefined;
  readonly defaultValue?: DateValue | undefined;
  readonly onChange?: DateChangeHandler | undefined;
  readonly placeholder?: string | undefined;
  readonly disabled?: boolean | undefined;
  readonly readOnly?: boolean | undefined;
  readonly required?: boolean | undefined;
  readonly clearable?: boolean | undefined;
  readonly loading?: boolean | undefined;
  readonly error?: boolean | string | undefined;
  readonly minDate?: SelectedDate | undefined;
  readonly maxDate?: SelectedDate | undefined;
  readonly disabledDates?: readonly SelectedDate[] | undefined;
  readonly disabledWeekdays?: readonly Weekday[] | undefined;
  readonly isDateDisabled?: DisabledDatePredicate | undefined;
  readonly renderDay?: DayRenderer | undefined;
  readonly renderHeader?: ((controls: CalendarHeaderControls) => ReactNode) | undefined;
  readonly renderFooter?: ((controls: CalendarFooterControls) => ReactNode) | undefined;
  readonly size?: PickerSize | undefined;
  readonly theme?: PickerTheme | undefined;
  readonly unstyled?: boolean | undefined;
  readonly className?: string | undefined;
  readonly style?: CSSProperties | undefined;
  readonly classNames?:
    | (CalendarClassNames & {
        root?: string | undefined;
        control?: string | undefined;
        trigger?: string | undefined;
        clear?: string | undefined;
        popover?: string | undefined;
        switcher?: string | undefined;
        switcherButton?: string | undefined;
        error?: string | undefined;
      })
    | undefined;
  readonly styles?:
    | (CalendarStyles & {
        root?: CSSProperties | undefined;
        control?: CSSProperties | undefined;
        trigger?: CSSProperties | undefined;
        clear?: CSSProperties | undefined;
        popover?: CSSProperties | undefined;
        switcher?: CSSProperties | undefined;
        switcherButton?: CSSProperties | undefined;
        error?: CSSProperties | undefined;
      })
    | undefined;
  readonly labels?: Partial<CalendarLabels> | undefined;
  readonly id?: string | undefined;
  readonly name?: string | undefined;
  readonly ariaLabel?: string | undefined;
  readonly describedBy?: string | undefined;
  readonly timeZone?: string | undefined;
  /** Controls the popover. Pair it with `onOpenChange`. */
  readonly open?: boolean | undefined;
  readonly defaultOpen?: boolean | undefined;
  readonly onOpenChange?: ((open: boolean) => void) | undefined;
  /** Called when focus leaves the whole picker, including its popover. */
  readonly onBlur?: (() => void) | undefined;
  readonly onClear?: (() => void) | undefined;
  readonly displayFormat?: string | undefined;
}

export interface CalendarHeaderControls {
  readonly view: ViewMonth;
  readonly calendar: CalendarKind;
  readonly onPreviousMonth: () => void;
  readonly onNextMonth: () => void;
  readonly onPreviousYear: () => void;
  readonly onNextYear: () => void;
  readonly onToday: () => void;
}

export type NepaliDatePickerProps = Omit<BasePickerProps, "calendar" | "defaultCalendar">;
export type EnglishDatePickerProps = Omit<BasePickerProps, "calendar" | "defaultCalendar">;
export type DualDatePickerProps = BasePickerProps;

export interface DateRange {
  readonly start: DateValue;
  readonly end: DateValue;
}
export type PresetKey =
  | "today"
  | "yesterday"
  | "last7"
  | "last30"
  | "thisMonth"
  | "lastMonth"
  | "thisYear"
  | "custom";
export interface DateRangePreset {
  readonly key: PresetKey;
  readonly label: string;
  readonly range?: DateRange | undefined;
}
export interface DateRangeChangeContext {
  readonly start: DateChangeContext | null;
  readonly end: DateChangeContext | null;
  readonly days: number | null;
}
export interface DateRangePickerProps extends Omit<
  BasePickerProps,
  "value" | "defaultValue" | "onChange" | "minDate" | "maxDate"
> {
  readonly value?: DateRange | undefined;
  readonly defaultValue?: DateRange | undefined;
  readonly onChange?: ((value: DateRange, context: DateRangeChangeContext) => void) | undefined;
  readonly minDate?: SelectedDate | undefined;
  readonly maxDate?: SelectedDate | undefined;
  readonly exclusive?: boolean | undefined;
  readonly minRangeLength?: number | undefined;
  readonly maxRangeLength?: number | undefined;
  readonly presets?: readonly PresetKey[] | false | undefined;
  readonly presetLabels?: Partial<Record<PresetKey, string>> | undefined;
  readonly onPreset?: ((preset: PresetKey) => void) | undefined;
}

export interface DateInputProps extends CalendarThemeProps {
  readonly calendar: CalendarKind;
  readonly value?: DateValue | undefined;
  readonly defaultValue?: DateValue | undefined;
  readonly onChange?: DateChangeHandler | undefined;
  readonly onValidityChange?: ((valid: boolean, message?: string) => void) | undefined;
  readonly format?: string | undefined;
  readonly placeholder?: string | undefined;
  readonly disabled?: boolean | undefined;
  readonly readOnly?: boolean | undefined;
  readonly required?: boolean | undefined;
  readonly name?: string | undefined;
  readonly id?: string | undefined;
  readonly className?: string | undefined;
  readonly style?: CSSProperties | undefined;
  readonly unstyled?: boolean | undefined;
  readonly theme?: PickerTheme | undefined;
  readonly minDate?: SelectedDate | undefined;
  readonly maxDate?: SelectedDate | undefined;
  readonly parseMode?: "strict" | "permissive" | undefined;
  readonly error?: boolean | string | undefined;
  readonly ariaLabel?: string | undefined;
  readonly describedBy?: string | undefined;
  readonly onBlur?: (() => void) | undefined;
}

export type { CalendarDay, FormatOptions };
