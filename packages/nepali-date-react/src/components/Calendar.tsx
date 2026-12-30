import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
} from "react";
import {
  LOCALES,
  addMonths,
  getCalendarMonth,
  getDefaultLocale,
  getWeekday,
  toNepaliNumerals,
  type CalendarKind,
} from "@axcore/nepali-date";
import {
  activeDate,
  clampDate,
  clampView,
  dateFromSerial,
  dayKey,
  formatSelected,
  fromAd,
  fromBs,
  lastSupportedDate,
  monthIndex,
  serialOf,
  shiftMonth,
  viewBounds,
  viewOf,
} from "../adapters";
import { useToday } from "../hooks/internal";
import { Icon } from "../icons";
import { resolveLabels } from "../labels";
import type {
  CalendarClassNames,
  CalendarFooterControls,
  CalendarProps,
  CalendarStyles,
  SelectedDate,
  ViewMonth,
} from "../types";
import { cx } from "../utils";
import { UnitGrid } from "./UnitGrid";

type Panel = "days" | "months" | "years";
type Part = keyof CalendarClassNames;

const YEARS_PER_PAGE = 12;
const WEEK_ROWS = 6;
const DAY_TAB_STOP = '[data-serial][tabindex="0"]';
const UNIT_TAB_STOP = '[data-unit][tabindex="0"]';

/** Resolves the class and style of one part plus every state that is active on it. */
function makeProps(
  unstyled: boolean | undefined,
  classNames: CalendarClassNames | undefined,
  styles: CalendarStyles | undefined,
  part: Part,
  states: ReadonlyArray<Part | false> = [],
): { className?: string; style?: CSSProperties } {
  const parts = [part, ...states.filter((state) => state !== false)];
  const className = cx(
    ...(unstyled ? [] : parts.map((name) => `axnd-${name}`)),
    ...parts.map((name) => classNames?.[name]),
  );
  const applied = parts.flatMap((name) => styles?.[name] ?? []);
  return {
    ...(className ? { className } : {}),
    ...(applied.length > 0 ? { style: Object.assign({}, ...applied) as CSSProperties } : {}),
  };
}

export function Calendar(props: CalendarProps): ReactElement {
  const {
    calendar,
    locale = getDefaultLocale(),
    numberingSystem,
    weekStartsOn = 0,
    value,
    rangeStart,
    rangeEnd,
    previewDate,
    rangeExclusive = false,
    onSelect,
    onHoverDate,
    minDate,
    maxDate,
    disabledDates,
    disabledWeekdays,
    isDateDisabled,
    renderDay,
    unstyled,
    classNames,
    styles,
    showFooter = true,
    showSecondaryDate = false,
    renderFooter,
    onMonthChange,
    onClear,
    timeZone = "Asia/Kathmandu",
    theme = "auto",
    renderIcon,
  } = props;
  const labels = resolveLabels(locale, props.labels);
  const today = useToday(timeZone);
  const bounds = viewBounds(calendar, minDate, maxDate);

  // The view follows the selection until the user navigates, and again when the selection changes.
  const anchor = value ?? rangeEnd ?? rangeStart;
  const viewKey = `${calendar}|${dayKey(anchor)}`;
  const [navigated, setNavigated] = useState<{ key: string; view: ViewMonth } | null>(() =>
    props.defaultMonth ? { key: viewKey, view: props.defaultMonth } : null,
  );
  const view = clampView(
    props.month ??
      (navigated?.key === viewKey
        ? navigated.view
        : viewOf(anchor ?? clampDate(today ?? lastSupportedDate(), minDate, maxDate), calendar)),
    calendar,
  );
  const viewIndex = monthIndex(view);

  const [panel, setPanel] = useState<Panel>("days");
  const [panelYear, setPanelYear] = useState(view.year);
  const [focusedSerial, setFocusedSerial] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  // Focus that has to wait for the next render, when the target month or panel exists.
  const pendingFocus = useRef<string | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const focused = document.activeElement;
    // A navigation button that disables itself at a limit would swallow every further key press.
    const stranded = root?.contains(focused) && focused?.matches(":disabled");
    const selector =
      pendingFocus.current ?? (stranded ? `${DAY_TAB_STOP}, ${UNIT_TAB_STOP}` : null);
    pendingFocus.current = null;
    if (selector) root?.querySelector<HTMLElement>(selector)?.focus();
  });

  const { autoFocus = false } = props;
  useEffect(() => {
    if (!autoFocus) return;
    const root = rootRef.current;
    const target =
      root?.querySelector<HTMLElement>(DAY_TAB_STOP) ??
      root?.querySelector<HTMLElement>("button:not(:disabled)");
    // Built-in popovers place themselves on screen; an unstyled one may open below the fold.
    target?.focus({ preventScroll: !unstyled });
  }, [autoFocus, unstyled]);

  const grid = useMemo(
    () => getCalendarMonth(calendar, view.year, view.month, { weekStartsOn }),
    [calendar, view.year, view.month, weekStartsOn],
  );
  const disabledSerials = useMemo(() => new Set(disabledDates?.map(serialOf)), [disabledDates]);
  const minSerial = minDate ? serialOf(minDate) : Number.NEGATIVE_INFINITY;
  const maxSerial = maxDate ? serialOf(maxDate) : Number.POSITIVE_INFINITY;
  const todaySerial = today ? serialOf(today) : null;
  const selectedSerial = value ? serialOf(value) : null;
  const startSerial = rangeStart ? serialOf(rangeStart) : null;
  const endSerial = rangeEnd ? serialOf(rangeEnd) : null;
  const previewSerial = previewDate ? serialOf(previewDate) : null;

  const usesDevanagari = numberingSystem ? numberingSystem === "deva" : locale === "ne";
  const digits = (number: number) => (usesDevanagari ? toNepaliNumerals(number) : String(number));
  const monthNames =
    labels.months ?? (calendar === "BS" ? LOCALES[locale].months : LOCALES[locale].gregorianMonths);
  const weekdayNames = labels.weekdays ?? LOCALES[locale].weekdaysShort;
  const part = (name: Part, states?: ReadonlyArray<Part | false>) =>
    makeProps(unstyled, classNames, styles, name, states);

  function setView(next: ViewMonth) {
    const clamped = clampView(next, calendar, bounds);
    if (props.month === undefined) setNavigated({ key: viewKey, view: clamped });
    if (monthIndex(clamped) !== viewIndex) onMonthChange?.(clamped);
  }

  function isDisabled(date: SelectedDate, serial = serialOf(date)): boolean {
    return (
      serial < minSerial ||
      serial > maxSerial ||
      disabledSerials.has(serial) ||
      Boolean(disabledWeekdays?.includes(getWeekday(date.toCalendar(calendar)))) ||
      Boolean(isDateDisabled?.(date, calendar))
    );
  }

  function chooseToday() {
    if (!today) return;
    setPanel("days");
    setView(viewOf(today, calendar));
    if (!isDisabled(today)) onSelect?.(today);
  }

  /** Nearest selectable day at or beyond `serial`, searching about a year in one direction. */
  function findEnabled(serial: number, step: number): number | null {
    for (let tries = 0, next = serial; tries < 366; tries += 1, next += step) {
      if (step < 0 ? next < minSerial : next > maxSerial) return null;
      const date = dateFromSerial(next);
      if (!date) return null;
      if (!isDisabled(date, next)) return next;
    }
    return null;
  }

  function monthAway(date: SelectedDate, months: number): number | null {
    try {
      const target = addMonths(date.toCalendar(calendar), months);
      const serial = serialOf(target.calendar === "BS" ? fromBs(target.date) : fromAd(target.date));
      return Math.min(Math.max(serial, minSerial), maxSerial);
    } catch {
      return null;
    }
  }

  function keyTarget(event: KeyboardEvent, serial: number): number | null | undefined {
    const date = dateFromSerial(serial);
    if (!date) return null;
    const column = (getWeekday(date.toCalendar(calendar)) - weekStartsOn + 7) % 7;
    switch (event.key) {
      case "ArrowLeft":
        return findEnabled(serial - 1, -1);
      case "ArrowRight":
        return findEnabled(serial + 1, 1);
      case "ArrowUp":
        return findEnabled(serial - 7, -7);
      case "ArrowDown":
        return findEnabled(serial + 7, 7);
      case "Home":
        return findEnabled(Math.max(serial - column, minSerial, 0), 1);
      case "End":
        return findEnabled(
          Math.min(serial + 6 - column, maxSerial, serialOf(lastSupportedDate())),
          -1,
        );
      case "PageUp":
      case "PageDown": {
        const direction = event.key === "PageUp" ? -1 : 1;
        const target = monthAway(date, direction * (event.shiftKey ? 12 : 1));
        if (target === null) return null;
        return findEnabled(target, 1) ?? findEnabled(target, -1);
      }
      default:
        return undefined;
    }
  }

  function handleGridKeyDown(event: KeyboardEvent<HTMLTableElement>) {
    const serial = (event.target as HTMLElement).closest<HTMLElement>("[data-serial]")?.dataset
      .serial;
    if (serial === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = keyTarget(event, Number(serial));
    if (target === undefined) return;
    event.preventDefault();
    const date = target === null ? null : dateFromSerial(target);
    if (target === null || !date) return;
    const selector = `[data-serial="${target}"]`;
    const visible = rootRef.current?.querySelector<HTMLElement>(selector);
    if (visible) {
      visible.focus();
      return;
    }
    pendingFocus.current = selector;
    setFocusedSerial(target);
    setView(viewOf(date, calendar));
  }

  function describeDay(date: SelectedDate): string {
    const inCalendar = (kind: CalendarKind, pattern: string) =>
      formatSelected(date, kind, pattern, locale, numberingSystem);
    const label = inCalendar(calendar, "dddd, D MMMM YYYY");
    return showSecondaryDate
      ? `${label}, ${inCalendar(calendar === "BS" ? "AD" : "BS", "D MMMM YYYY")}`
      : label;
  }

  function openPanel(next: Panel) {
    if (panel === "days") setPanelYear(view.year);
    pendingFocus.current = next === "days" ? DAY_TAB_STOP : UNIT_TAB_STOP;
    setPanel(next);
  }

  const canClear = Boolean(props.clearable && (value || rangeStart || rangeEnd));
  const footerControls: CalendarFooterControls = onClear
    ? { onToday: chooseToday, onClear, canClear }
    : { onToday: chooseToday, canClear };

  const navButton = (
    label: string,
    direction: "previous" | "next",
    double: boolean,
    disabled: boolean,
    onClick: () => void,
  ) => (
    <button
      type="button"
      {...part("navButton")}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {renderIcon?.(direction) ?? <Icon name={double ? `${direction}Double` : direction} />}
    </button>
  );

  const minYear = Math.floor(bounds.min / 12);
  const maxYear = Math.floor(bounds.max / 12);
  const pageStart = panelYear - (panelYear % YEARS_PER_PAGE);
  const pageEnd = pageStart + YEARS_PER_PAGE - 1;
  const monthTitle = `${monthNames[view.month - 1] ?? ""} ${digits(view.year)}`;

  function renderHeader() {
    if (props.renderHeader) {
      return props.renderHeader({
        view,
        calendar,
        onPreviousMonth: () => setView(shiftMonth(view, calendar, -1)),
        onNextMonth: () => setView(shiftMonth(view, calendar, 1)),
        onPreviousYear: () => setView(shiftMonth(view, calendar, -12)),
        onNextYear: () => setView(shiftMonth(view, calendar, 12)),
        onToday: chooseToday,
      });
    }
    const title =
      panel === "days"
        ? monthTitle
        : panel === "months"
          ? digits(panelYear)
          : `${digits(Math.max(pageStart, minYear))} – ${digits(Math.min(pageEnd, maxYear))}`;
    const hint =
      panel === "days"
        ? labels.chooseMonth
        : panel === "months"
          ? labels.chooseYear
          : labels.chooseDate;
    const atMin = viewIndex <= bounds.min;
    const atMax = viewIndex >= bounds.max;
    const pageBy = panel === "years" ? YEARS_PER_PAGE : 1;
    const movePanel = (delta: number) =>
      setPanelYear(Math.min(Math.max(panelYear + delta * pageBy, minYear), maxYear));
    return (
      <div {...part("header")}>
        {panel === "days" ? (
          <>
            {navButton(labels.previousYear, "previous", true, atMin, () =>
              setView(shiftMonth(view, calendar, -12)),
            )}
            {navButton(labels.previousMonth, "previous", false, atMin, () =>
              setView(shiftMonth(view, calendar, -1)),
            )}
          </>
        ) : (
          navButton(
            panel === "years" ? labels.previousYears : labels.previousYear,
            "previous",
            false,
            (panel === "years" ? pageStart : panelYear) <= minYear,
            () => movePanel(-1),
          )
        )}
        <button
          type="button"
          {...part("monthLabel")}
          aria-label={`${title}, ${hint}`}
          onClick={() =>
            openPanel(panel === "days" ? "months" : panel === "months" ? "years" : "days")
          }
        >
          <span aria-live="polite">{title}</span>
          {!unstyled && <Icon name="chevronDown" />}
        </button>
        {panel === "days" ? (
          <>
            {navButton(labels.nextMonth, "next", false, atMax, () =>
              setView(shiftMonth(view, calendar, 1)),
            )}
            {navButton(labels.nextYear, "next", true, atMax, () =>
              setView(shiftMonth(view, calendar, 12)),
            )}
          </>
        ) : (
          navButton(
            panel === "years" ? labels.nextYears : labels.nextYear,
            "next",
            false,
            (panel === "years" ? pageEnd : panelYear) >= maxYear,
            () => movePanel(1),
          )
        )}
      </div>
    );
  }

  function renderUnits() {
    const current = today ? viewOf(today, calendar) : null;
    if (panel === "months") {
      return (
        <UnitGrid
          label={labels.chooseMonth}
          unstyled={unstyled}
          items={Array.from({ length: 12 }, (_, index) => {
            const position = panelYear * 12 + index;
            return {
              value: index + 1,
              label: monthNames[index] ?? "",
              selected: position === viewIndex,
              current: current !== null && position === monthIndex(current),
              disabled: position < bounds.min || position > bounds.max,
            };
          })}
          onPick={(month) => {
            setView({ year: panelYear, month });
            openPanel("days");
          }}
        />
      );
    }
    return (
      <UnitGrid
        label={labels.chooseYear}
        unstyled={unstyled}
        items={Array.from({ length: YEARS_PER_PAGE }, (_, index) => {
          const year = pageStart + index;
          return {
            value: year,
            label: digits(year),
            selected: year === panelYear,
            current: year === current?.year,
            disabled: year < minYear || year > maxYear,
          };
        })}
        onPick={(year) => {
          setPanelYear(year);
          openPanel("months");
        }}
      />
    );
  }

  function renderDays() {
    const weeks = grid.weeks.map((week) =>
      week.map((day) => {
        if (!day) return null;
        const date = fromBs(day.bs);
        const serial = serialOf(date);
        return { day, date, serial, disabled: isDisabled(date, serial) };
      }),
    );
    const enabled = weeks.flat().flatMap((cell) => (cell && !cell.disabled ? [cell.serial] : []));
    const tabStop =
      [focusedSerial, selectedSerial, endSerial, startSerial, todaySerial].find(
        (serial) => serial !== null && enabled.includes(serial),
      ) ?? enabled[0];
    // A range grows forward only: picking a day before the start restarts it.
    const spanEnd = endSerial ?? previewSerial;
    const inSpan = (serial: number) =>
      startSerial !== null &&
      spanEnd !== null &&
      (rangeExclusive
        ? serial > startSerial && serial < spanEnd
        : serial >= startSerial && serial <= spanEnd);

    return (
      <table
        {...part("table")}
        role="grid"
        aria-label={monthTitle}
        onKeyDown={handleGridKeyDown}
        onMouseLeave={() => onHoverDate?.(null)}
      >
        <thead>
          <tr>
            {Array.from({ length: 7 }, (_, index) => (
              <th key={index} scope="col" {...part("weekday")}>
                {weekdayNames[(weekStartsOn + index) % 7]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, weekIndex) => (
            <tr key={weekIndex} {...part("week")}>
              {week.map((cell, dayIndex) => {
                if (!cell) return <td key={dayIndex} aria-hidden="true" />;
                const { day, date, serial, disabled } = cell;
                const context = {
                  day,
                  selected: serial === selectedSerial,
                  disabled,
                  today: serial === todaySerial,
                  inRange: endSerial !== null && inSpan(serial),
                  rangeStart: serial === startSerial,
                  rangeEnd: serial === endSerial,
                  preview: endSerial === null && inSpan(serial),
                };
                return (
                  <td key={dayIndex}>
                    <button
                      type="button"
                      data-serial={serial}
                      {...part("day", [
                        context.today && "today",
                        context.inRange && "inRange",
                        context.preview && "rangePreview",
                        context.selected && "selected",
                        context.rangeStart && "rangeStart",
                        context.rangeEnd && "rangeEnd",
                        disabled && "disabled",
                      ])}
                      tabIndex={serial === tabStop ? 0 : -1}
                      aria-label={describeDay(date)}
                      aria-pressed={context.selected || context.rangeStart || context.rangeEnd}
                      aria-current={context.today ? "date" : undefined}
                      disabled={disabled}
                      onClick={() => onSelect?.(date)}
                      onMouseEnter={() => onHoverDate?.(date)}
                      onFocus={() => {
                        setFocusedSerial(serial);
                        onHoverDate?.(date);
                      }}
                    >
                      {renderDay ? renderDay(day, context) : digits(activeDate(date, calendar).day)}
                      {showSecondaryDate && !renderDay && (
                        <span
                          aria-hidden="true"
                          className={unstyled ? undefined : "axnd-secondary"}
                        >
                          {calendar === "BS" ? day.ad.day : toNepaliNumerals(day.bs.day)}
                        </span>
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
          {/* Keeps the height constant so controls never move while browsing months. */}
          {!unstyled &&
            Array.from({ length: WEEK_ROWS - weeks.length }, (_, index) => (
              <tr key={`filler-${index}`} aria-hidden="true">
                <td colSpan={7}>
                  <span className="axnd-filler" />
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    );
  }

  return (
    <div
      ref={rootRef}
      role="group"
      data-theme={theme}
      {...part("root")}
      aria-label={props.ariaLabel ?? labels.chooseDate}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || panel === "days") return;
        event.preventDefault();
        event.stopPropagation();
        openPanel("days");
      }}
    >
      {renderHeader()}
      {panel === "days" ? renderDays() : renderUnits()}
      {showFooter && (
        <div {...part("footer")}>
          {renderFooter ? (
            renderFooter(footerControls)
          ) : (
            <>
              <button
                type="button"
                className={unstyled ? undefined : "axnd-action"}
                disabled={!today}
                onClick={chooseToday}
              >
                {labels.today}
              </button>
              {props.clearable && onClear && (
                <button
                  type="button"
                  className={unstyled ? undefined : "axnd-action axnd-action-muted"}
                  disabled={!canClear}
                  onClick={onClear}
                >
                  {labels.clear}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
